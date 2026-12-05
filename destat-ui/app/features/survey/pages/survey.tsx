import { useEffect, useState } from "react";
import { Link, useNavigate, useRevalidator } from "react-router";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import type { Address } from "viem";
import type { Route } from "./+types/survey";
import { Button } from "~/components/ui/button";
import { rabbykit, TARGET_CHAIN } from "~/lib/wallet";
import { useEnsureChain } from "~/lib/use-ensure-chain";
import { SURVEY_ABI } from "../constant";
import { fetchAnswers, fetchQuestions, fetchSurvey } from "../lib/onchain";
import { fetchSurveyRows } from "../lib/offchain";
import { increaseView, saveAnswer } from "../lib/offchain";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const address = params.surveyId as Address;
  const [survey, questions, answers, rows] = await Promise.all([
    fetchSurvey(address),
    fetchQuestions(address),
    fetchAnswers(address),
    fetchSurveyRows(),
  ]);
  const image = rows.get(address.toLowerCase())?.image ?? null;
  return { image, survey, questions, respondents: answers.map((a) => a.respondent.toLowerCase()) };
}

export default function Survey({ loaderData }: Route.ComponentProps) {
  const { image, survey, questions, respondents } = loaderData;
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: TARGET_CHAIN.id });
  const { writeContractAsync } = useWriteContract();
  const ensureChain = useEnsureChain();

  const [selected, setSelected] = useState<(number | null)[]>(questions.map(() => null));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    increaseView(survey.address);
  }, [survey.address]);

  const alreadyAnswered = !!address && respondents.includes(address.toLowerCase());

  const onSubmit = async () => {
    setError(undefined);
    if (!isConnected || !address) return rabbykit.open();
    if (selected.some((s) => s === null)) return setError("Please answer every question");
    if (!publicClient) return setError("Cannot connect to Kairos RPC");

    try {
      setPending(true);
      await ensureChain();
      const answers = selected as number[];
      const hash = await writeContractAsync({
        chainId: TARGET_CHAIN.id,
        address: survey.address,
        abi: SURVEY_ABI,
        functionName: "submitAnswer",
        args: [{ respondent: address, answers }],
      });
      await publicClient.waitForTransactionReceipt({ hash });
      try {
        await saveAnswer({ survey_id: survey.address, respondent: address, answers, tx_hash: hash });
      } catch (err) {
        console.error("Failed to save answer", err);
      }
      revalidator.revalidate();
      navigate(`/survey/${survey.address}/result`);
    } catch (err: any) {
      console.error(err);
      setError(err?.shortMessage ?? err?.message ?? "Transaction failed");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      {image && <img src={image} alt={survey.title} className="h-56 w-full rounded-xl object-cover" />}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{survey.title}</h1>
        <p className="text-muted-foreground">{survey.description}</p>
        <p className="text-sm">
          {survey.answerCount} / {survey.targetNumber} responses · Reward {survey.reward} KAIA
        </p>
        <Link to={`/survey/${survey.address}/result`} className="text-sm underline">
          View results
        </Link>
      </div>

      {questions.map((q, qi) => (
        <div key={qi} className="space-y-3 rounded-xl border p-4">
          <h2 className="font-medium">
            {qi + 1}. {q.question}
          </h2>
          <div className="space-y-2">
            {q.options.map((o, oi) => (
              <label key={oi} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name={`q-${qi}`}
                  checked={selected[qi] === oi}
                  disabled={survey.finished || pending}
                  onChange={() => setSelected((s) => s.map((v, i) => (i === qi ? oi : v)))}
                />
                {o}
              </label>
            ))}
          </div>
        </div>
      ))}

      {error && <p className="text-sm text-red-500">{error}</p>}
      {survey.finished ? (
        <p className="text-muted-foreground">This survey has ended.</p>
      ) : (
        <Button onClick={onSubmit} disabled={pending} className="w-full">
          {pending
            ? "Submitting..."
            : !isConnected
              ? "Connect wallet"
              : alreadyAnswered
                ? "Submit again"
                : `Submit & get ${survey.reward} KAIA`}
        </Button>
      )}
    </div>
  );
}

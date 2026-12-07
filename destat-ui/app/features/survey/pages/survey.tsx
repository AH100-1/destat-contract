import { useEffect, useState } from "react";
import { Link, useRevalidator } from "react-router";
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
import SurveyResultView, {
  countAnswers,
} from "../components/survey-result-view";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const address = params.surveyId as Address;
  const [survey, questions, answers, rows] = await Promise.all([
    fetchSurvey(address),
    fetchQuestions(address),
    fetchAnswers(address),
    fetchSurveyRows(),
  ]);
  const image = rows.get(address.toLowerCase())?.image ?? null;
  return {
    image,
    survey,
    questions,
    answers: answers.map((a) => ({
      respondent: a.respondent.toLowerCase(),
      answers: a.answers.map(Number),
    })),
    counts: countAnswers(questions, answers),
  };
}

export default function Survey({ loaderData }: Route.ComponentProps) {
  const { image, survey, questions, answers, counts } = loaderData;
  const revalidator = useRevalidator();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: TARGET_CHAIN.id });
  const { writeContractAsync } = useWriteContract();
  const ensureChain = useEnsureChain();

  const [selected, setSelected] = useState<(number | null)[]>(
    questions.map(() => null),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    increaseView(survey.address);
  }, [survey.address]);

  // 이미 응답한 지갑이면 폼 대신 결과(진행률)를 보여준다
  const myAnswer = address
    ? answers.find((a) => a.respondent === address.toLowerCase())
    : undefined;
  const alreadyAnswered = !!myAnswer;

  const onSubmit = async () => {
    setError(undefined);
    if (!isConnected || !address) return rabbykit.open();
    if (selected.some((s) => s === null))
      return setError("Please answer every question");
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
        await saveAnswer({
          survey_id: survey.address,
          respondent: address,
          answers,
          tx_hash: hash,
        });
      } catch (err) {
        console.error("Failed to save answer", err);
      }
      // 다시 불러오면 내 응답이 포함되어 결과 화면으로 바뀐다
      revalidator.revalidate();
    } catch (err: any) {
      console.error(err);
      setError(err?.shortMessage ?? err?.message ?? "Transaction failed");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      {image && (
        <img
          src={image}
          alt={survey.title}
          className="h-56 w-full rounded-xl object-cover"
        />
      )}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{survey.title}</h1>
        <p className="text-muted-foreground">{survey.description}</p>
        <p className="text-sm">
          {survey.answerCount} / {survey.targetNumber} responses · Reward{" "}
          {survey.reward} KAIA
        </p>
        <Link
          to={`/survey/${survey.address}/result`}
          className="text-sm underline"
        >
          View results
        </Link>
      </div>

      {alreadyAnswered || survey.finished ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-muted px-4 py-3 text-sm">
            {alreadyAnswered
              ? "You've answered this survey. Your choices are marked with ✓."
              : "This survey has ended."}
          </p>
          <SurveyResultView
            questions={questions}
            counts={counts}
            total={answers.length}
            mine={myAnswer?.answers}
          />
        </div>
      ) : (
        <>
          {questions.map((q, qi) => (
            <div key={qi} className="space-y-3 rounded-xl border p-4">
              <h2 className="font-medium">
                {qi + 1}. {q.question}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((o, oi) => (
                  <label key={oi} className="cursor-pointer">
                    <input
                      type="radio"
                      name={`q-${qi}`}
                      className="peer hidden"
                      checked={selected[qi] === oi}
                      disabled={pending}
                      onChange={() =>
                        setSelected((s) => s.map((v, i) => (i === qi ? oi : v)))
                      }
                    />
                    <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition peer-checked:border-primary peer-checked:bg-primary/10 [&>span]:peer-checked:border-[5px] [&>span]:peer-checked:border-primary">
                      <span className="size-4 shrink-0 rounded-full border-2 border-muted-foreground/40" />
                      {o}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button onClick={onSubmit} disabled={pending} className="w-full">
            {pending
              ? "Submitting..."
              : !isConnected
                ? "Connect wallet"
                : `Submit & get ${survey.reward} KAIA`}
          </Button>
        </>
      )}
    </div>
  );
}

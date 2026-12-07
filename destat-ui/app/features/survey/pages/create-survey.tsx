import { useState } from "react";
import { useNavigate } from "react-router";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { parseEther, parseEventLogs } from "viem";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input, Textarea } from "~/components/ui/input";
import { rabbykit, TARGET_CHAIN } from "~/lib/wallet";
import { useEnsureChain } from "~/lib/use-ensure-chain";
import { SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";
import { saveSurvey, uploadImage } from "../lib/offchain";

// type alias (interface 는 Supabase Json 타입에 할당되지 않음)
type QuestionInput = {
  question: string;
  options: string[];
};

const emptyQuestion = (): QuestionInput => ({
  question: "",
  options: ["", ""],
});

export default function CreateSurvey() {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: TARGET_CHAIN.id });
  const { writeContractAsync } = useWriteContract();
  const ensureChain = useEnsureChain();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetNumber, setTargetNumber] = useState(5);
  const [pool, setPool] = useState("0.1");
  const [image, setImage] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [questions, setQuestions] = useState<QuestionInput[]>([
    emptyQuestion(),
  ]);
  const [status, setStatus] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  const updateQuestion = (
    qi: number,
    fn: (q: QuestionInput) => QuestionInput,
  ) => setQuestions((qs) => qs.map((q, i) => (i === qi ? fn(q) : q)));

  const validate = () => {
    if (!title.trim() || !description.trim())
      return "Title and description are required";
    if (targetNumber < 1) return "Target number must be at least 1";
    if (!(Number(pool) > 0)) return "Reward pool must be greater than 0";
    for (const q of questions) {
      if (!q.question.trim()) return "Every question needs text";
      if (q.options.length < 2 || q.options.some((o) => !o.trim()))
        return "Every question needs at least 2 non-empty options";
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    const invalid = validate();
    if (invalid) return setError(invalid);
    if (!isConnected || !address) return rabbykit.open();
    if (!publicClient) return setError("Cannot connect to Kairos RPC");

    try {
      setPending(true);
      await ensureChain();

      // 1) SurveyFactory.createSurvey 로 Survey 컨트랙트 배포
      setStatus("Waiting for wallet confirmation...");
      const hash = await writeContractAsync({
        chainId: TARGET_CHAIN.id,
        address: SURVEY_FACTORY,
        abi: SURVEY_FACTORY_ABI,
        functionName: "createSurvey",
        args: [
          {
            title,
            description,
            targetNumber: BigInt(targetNumber),
            questions: questions.map((q) => ({
              question: q.question,
              options: q.options,
            })),
          },
        ],
        value: parseEther(pool),
      });

      // 2) receipt 의 SurveyCreated 이벤트에서 새 Survey 주소 추출
      setStatus("Deploying survey contract...");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      const [event] = parseEventLogs({
        abi: SURVEY_FACTORY_ABI,
        eventName: "SurveyCreated",
        logs: receipt.logs,
      });
      if (!event) throw new Error("SurveyCreated event not found");
      const surveyAddress = event.args.surveyAddress;

      // 3) Supabase 에 메타데이터 저장 (실패해도 온체인 설문은 유효)
      setStatus("Saving metadata...");
      let imageUrl: string | null = null;
      if (image) {
        setStatus("Uploading image...");
        try {
          imageUrl = await uploadImage(surveyAddress, image);
        } catch (err) {
          console.error("Failed to upload image", err);
        }
      }
      try {
        await saveSurvey({
          image: imageUrl,
          id: surveyAddress,
          title,
          description,
          target_number: targetNumber,
          reward_amount: Number(pool) / targetNumber,
          questions,
          owner: address.toLowerCase(),
        });
      } catch (err) {
        console.error("Failed to save survey metadata", err);
      }

      navigate(`/survey/${surveyAddress}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.shortMessage ?? err?.message ?? "Transaction failed");
    } finally {
      setPending(false);
      setStatus(undefined);
    }
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create survey</CardTitle>
          <CardDescription>
            The reward pool is split equally among the target respondents.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Title</span>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Description</span>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Cover image (optional)</span>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && file.size > 2 * 1024 * 1024) {
                  setError("Image must be 2MB or smaller");
                  return;
                }
                setImage(file);
                setPreview(file ? URL.createObjectURL(file) : undefined);
              }}
            />
            {preview && (
              <img
                src={preview}
                alt="preview"
                className="mt-2 h-40 w-full rounded-lg object-cover"
              />
            )}
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium">Target respondents</span>
              <Input
                type="number"
                min={1}
                value={targetNumber}
                onChange={(e) => setTargetNumber(Number(e.target.value))}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-sm font-medium">Reward pool (KAIA)</span>
              <Input
                type="number"
                step="0.001"
                min={0}
                value={pool}
                onChange={(e) => setPool(e.target.value)}
              />
            </label>
          </div>
          <p className="text-sm text-muted-foreground">
            Reward per response:{" "}
            {targetNumber > 0 ? (Number(pool) / targetNumber).toFixed(4) : "-"}{" "}
            KAIA
          </p>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Questions</h2>
            {questions.map((q, qi) => (
              <div key={qi} className="space-y-3 rounded-xl border p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder={`Question ${qi + 1}`}
                    value={q.question}
                    onChange={(e) =>
                      updateQuestion(qi, (q) => ({
                        ...q,
                        question: e.target.value,
                      }))
                    }
                  />
                  {questions.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setQuestions((qs) => qs.filter((_, i) => i !== qi))
                      }
                    >
                      Remove
                    </Button>
                  )}
                </div>
                {q.options.map((o, oi) => (
                  <div key={oi} className="flex gap-2 pl-4">
                    <Input
                      placeholder={`Option ${oi + 1}`}
                      value={o}
                      onChange={(e) =>
                        updateQuestion(qi, (q) => ({
                          ...q,
                          options: q.options.map((x, j) =>
                            j === oi ? e.target.value : x,
                          ),
                        }))
                      }
                    />
                    {q.options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() =>
                          updateQuestion(qi, (q) => ({
                            ...q,
                            options: q.options.filter((_, j) => j !== oi),
                          }))
                        }
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    updateQuestion(qi, (q) => ({
                      ...q,
                      options: [...q.options, ""],
                    }))
                  }
                >
                  + Add option
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])}
            >
              + Add question
            </Button>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" disabled={pending} className="w-full">
            {pending
              ? (status ?? "Processing...")
              : isConnected
                ? "Create survey"
                : "Connect wallet"}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}

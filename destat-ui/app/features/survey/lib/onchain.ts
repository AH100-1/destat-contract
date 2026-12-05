import { readContract } from "@wagmi/core";
import { formatEther, type Address } from "viem";
import { config, TARGET_CHAIN } from "~/lib/wallet";
import { SURVEY_ABI, SURVEY_FACTORY, SURVEY_FACTORY_ABI } from "../constant";

export interface OnchainSurvey {
  address: Address;
  title: string;
  description: string;
  targetNumber: number;
  reward: string; // 응답 1건당 보상 (KAIA)
  answerCount: number;
  finished: boolean;
}

const read = (address: Address, functionName: any) =>
  readContract(config, {
    chainId: TARGET_CHAIN.id,
    address,
    abi: SURVEY_ABI,
    functionName,
  }) as Promise<any>;

// SurveyFactory 에 등록된 Survey 주소 목록
export async function fetchSurveyAddresses(): Promise<readonly Address[]> {
  return readContract(config, {
    chainId: TARGET_CHAIN.id,
    address: SURVEY_FACTORY,
    abi: SURVEY_FACTORY_ABI,
    functionName: "getSurveys",
  });
}

export async function fetchSurvey(address: Address): Promise<OnchainSurvey> {
  const [title, description, targetNumber, rewardAmount, answers] =
    await Promise.all([
      read(address, "title"),
      read(address, "description"),
      read(address, "targetNumber"),
      read(address, "rewardAmount"),
      read(address, "getAnswers"),
    ]);
  return {
    address,
    title,
    description,
    targetNumber: Number(targetNumber),
    reward: formatEther(rewardAmount),
    answerCount: answers.length,
    finished: answers.length >= Number(targetNumber),
  };
}

export async function fetchAllSurveys(): Promise<OnchainSurvey[]> {
  const addresses = await fetchSurveyAddresses();
  const surveys = await Promise.all(addresses.map(fetchSurvey));
  return surveys.reverse(); // 최신순
}

export async function fetchQuestions(
  address: Address,
): Promise<{ question: string; options: string[] }[]> {
  return read(address, "getQuestions");
}

export async function fetchAnswers(
  address: Address,
): Promise<{ respondent: Address; answers: number[] }[]> {
  return read(address, "getAnswers");
}

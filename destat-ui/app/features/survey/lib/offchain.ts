import { supabase } from "~/postgres/supaclient";

import type { Database } from "../../../../database.types";

// npm run typegen 으로 생성한 Supabase 타입
export type SurveyRow = Database["public"]["Tables"]["survey"]["Row"];
export type SurveyOverview = Database["public"]["Views"]["all_survey_overview"]["Row"];
export type SurveyInsert = Database["public"]["Tables"]["survey"]["Insert"];

// Survey 컨트랙트 배포 후 메타데이터 저장
export async function saveSurvey(row: SurveyInsert) {
  const { error } = await supabase()
    .from("survey")
    .insert({ ...row, id: row.id.toLowerCase() });
  if (error) throw error;
}

// 대표 이미지를 Storage(images 버킷)에 올리고 public URL 반환
export async function uploadImage(surveyAddress: string, file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${surveyAddress.toLowerCase()}.${ext}`;
  const storage = supabase().storage.from("images");
  const { data, error } = await storage.upload(path, file, { contentType: file.type });
  if (error) throw error;
  return storage.getPublicUrl(data.path).data.publicUrl;
}

export async function saveAnswer(answer: {
  survey_id: string;
  respondent: string;
  answers: number[];
  tx_hash: string;
}) {
  const { error } = await supabase()
    .from("answer")
    .insert({
      ...answer,
      survey_id: answer.survey_id.toLowerCase(),
      respondent: answer.respondent.toLowerCase(),
    });
  if (error) throw error;
}

// 주소(소문자) -> row. Supabase 오류가 나도 온체인 데이터로는 화면이 나오도록 빈 Map 반환
export async function fetchSurveyRows(): Promise<Map<string, SurveyRow>> {
  const { data, error } = await supabase().from("survey").select("*");
  if (error) {
    console.error(error);
    return new Map();
  }
  return new Map(data.map((r) => [r.id.toLowerCase(), r]));
}

export async function increaseView(id: string) {
  const { error } = await supabase().rpc("increment_survey_view", {
    p_id: id.toLowerCase(),
  });
  if (error) console.error(error);
}

export type AnswerRow = Database["public"]["Tables"]["answer"]["Row"];

export async function fetchAnswerRows(): Promise<AnswerRow[]> {
  const { data, error } = await supabase()
    .from("answer")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return [];
  }
  return data;
}

// all_survey_overview 뷰 (메타데이터 + DB 응답 수), 주소(소문자) -> row
export async function fetchSurveyOverview(): Promise<Map<string, SurveyOverview>> {
  const { data, error } = await supabase().from("all_survey_overview").select("*");
  if (error) {
    console.error(error);
    return new Map();
  }
  return new Map(data.filter((r) => r.id).map((r) => [r.id!.toLowerCase(), r]));
}

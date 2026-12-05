import { supabase } from "~/postgres/supaclient";

export interface SurveyRow {
  id: string;
  title: string;
  description: string;
  target_number: number;
  reward_amount: number;
  questions: unknown;
  owner: string;
  image: string | null;
  view: number;
  created_at: string;
}

// Survey 컨트랙트 배포 후 메타데이터 저장
export async function saveSurvey(
  row: Omit<SurveyRow, "view" | "created_at" | "image"> & { image?: string | null },
) {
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
  const { data, error } = await storage.upload(path, file, { upsert: true, contentType: file.type });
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
  return new Map((data as SurveyRow[]).map((r) => [r.id.toLowerCase(), r]));
}

export async function increaseView(id: string) {
  const { error } = await supabase().rpc("increment_survey_view", {
    p_id: id.toLowerCase(),
  });
  if (error) console.error(error);
}

export interface AnswerRow {
  id: number;
  survey_id: string;
  respondent: string;
  answers: number[];
  tx_hash: string | null;
  created_at: string;
}

export async function fetchAnswerRows(): Promise<AnswerRow[]> {
  const { data, error } = await supabase()
    .from("answer")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    return [];
  }
  return data as AnswerRow[];
}

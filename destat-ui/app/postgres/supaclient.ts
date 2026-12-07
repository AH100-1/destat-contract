import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../database.types";

// .env 파일의 값을 사용 (키는 깃허브에 올리지 않음)
// 환경변수가 비어 있어도 페이지가 죽지 않도록 placeholder 사용
// 타입은 npm run typegen 으로 생성한 database.types.ts 사용
export const supabase = () =>
  createClient<Database>(
    import.meta.env.VITE_SUPABASE_URL || "http://localhost:54321",
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "public-anon-key",
  );

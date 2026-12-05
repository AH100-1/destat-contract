import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { parseEther } from "ethers";

// 테스트넷 KAIA가 넉넉하지 않으므로 최소 금액을 낮춰서 배포
// (필요하면 --parameters 로 덮어쓰기)
export default buildModule("SurveyFactoryModule", (m) => {
  const minPoolAmount = m.getParameter("minPoolAmount", parseEther("0.1"));
  const minRewardAmount = m.getParameter("minRewardAmount", parseEther("0.001"));

  const surveyFactory = m.contract("SurveyFactory", [
    minPoolAmount,
    minRewardAmount,
  ]);

  return { surveyFactory };
});

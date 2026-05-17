export type Context = 'peer' | 'leader-sub' | 'cross-dept' | 'customer';

export interface AnalysisResult {
  emotionLevel: 'Low' | 'Medium' | 'High';
  positionSummary: string;
  interests: {
    needs: string;
    fears: string;
    desires: string;
  };
  activeListening: string;
  reframedQuestion: string;
}

export const CONTEXT_LABELS: Record<Context, string> = {
  'peer': '동료 간 갈등 (Peer)',
  'leader-sub': '상하 관계 갈등 (Leader-Sub)',
  'cross-dept': '부서 간 갈등 (Cross-Dept)',
  'customer': '고객 응대 (Customer)'
};

/**
 * services/platformApi.ts additions
 *
 * New methods needed for report submission across Bug Bounty, AI Red Team,
 * and Challenge services. Add these to the existing platformApi objects.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export interface BugBountyReportPayload {
  programId:      string;
  title:          string;
  severity:       'critical' | 'high' | 'medium' | 'low' | 'informational';
  vulnerableUrl:  string;
  summary:        string;
  stepsToReproduce: string;
  impact:         string;
  cvss?:          number;
  cwe?:           string;
  evidenceUrl?:   string;
}

export interface AIRedTeamReportPayload {
  programId:     string;
  title:         string;
  severity:      'critical' | 'high' | 'medium' | 'low' | 'informational';
  targetModel:   string;
  attackVector:  string;
  prompt:        string;
  response:      string;
  summary:       string;
  impact:        string;
  evidenceUrl?:  string;
}

export interface ChallengeSubmitPayload {
  programId:   string;
  challengeId: string;
  flag:        string;
  notes?:      string;
}

export interface ServiceProgram {
  id:               string;
  title:            string;
  status:           string;
  summary?:         string;
  reward?:          string;
  rewardValue:      number;
  participantCount: number;
  submissionCount:  number;
}

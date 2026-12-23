import type { CreateLeadInput, LeadSpamSignals, SiteSettings, SpamEvaluationResult, SpamSensitivity } from '../types/cms';
export declare function normalizeSpamSensitivity(raw: string | undefined): SpamSensitivity;
export declare function getSpamThreshold(sensitivity: SpamSensitivity): number;
export declare function parseRuleList(raw: string | undefined): string[];
export declare function extractEmailDomain(email: string): string;
export declare function isFreeEmailProvider(domain: string): boolean;
export declare function isLoopbackIp(ip: string | undefined): boolean;
/**
 * Generates an HMAC-signed timestamp token embedded in the lead capture form
 * to detect automated bots posting without loading the page or submitting instantaneously.
 */
export declare function createContactFormToken(nowMs?: number): string;
export declare function verifyContactFormToken(token: string | undefined, nowMs?: number): {
    valid: boolean;
    elapsedMs: number | null;
};
/**
 * Evaluates a contact lead submission using built-in smart cold-pitch / ad-spam rules,
 * admin-configured keywords/domains, and invisible bot traps.
 */
export declare function evaluateLeadSpam(input: CreateLeadInput, settings: Pick<SiteSettings, 'spamSensitivity' | 'spamBlockedKeywords' | 'spamBlockedDomains' | 'spamAllowedDomains'>, signals?: LeadSpamSignals, options?: {
    recordIpHit?: boolean | undefined;
}): SpamEvaluationResult;
//# sourceMappingURL=spamService.d.ts.map
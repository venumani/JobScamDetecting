
import re


def analyze_job(job):
    """
    Analyze a job listing using transparent,
    rule-based fraud detection.
    """

    score = 0
    reasons = []

    text = " ".join([
        str(job.get("title", "")),
        str(job.get("company_name", "")),
        str(job.get("description", "")),
        str(job.get("salary", "")),
        str(job.get("recruiter_email", "")),
        str(job.get("company_website", ""))
    ]).lower()

    # Rule 1: Suspicious payment requests
    payment_keywords = [
        "registration fee",
        "pay money",
        "training fee",
        "security deposit",
        "processing fee",
        "upfront payment"
    ]

    for keyword in payment_keywords:
        if keyword in text:
            score += 30
            reasons.append(
                f"Suspicious payment request: {keyword}"
            )

    # Rule 2: Unrealistic job promises
    suspicious_promises = [
        "guaranteed job",
        "no interview required",
        "instant offer",
        "100% job guarantee",
        "earn money immediately"
    ]

    for keyword in suspicious_promises:
        if keyword in text:
            score += 15
            reasons.append(
                f"Unrealistic job promise: {keyword}"
            )

    # Rule 3: Suspicious email providers
    email = job.get("recruiter_email", "").lower()

    free_email_domains = [
        "gmail.com",
        "yahoo.com",
        "outlook.com",
        "hotmail.com"
    ]

    if email:
        domain = email.split("@")[-1]

        if domain in free_email_domains:
            score += 15
            reasons.append(
                "Recruiter uses a free email provider"
            )

    # Rule 4: Unrealistic salary claims
    salary_text = job.get("salary", "").lower()

    if re.search(r"\b\d{2,3}\s*lpa\b", salary_text):
        match = re.search(r"\b(\d{2,3})\s*lpa\b", salary_text)

        if match and int(match.group(1)) >= 50:
            score += 20
            reasons.append(
                "Very high salary claim requires verification"
            )

    # Keep score within 100
    score = min(score, 100)

    # Final classification
    if score >= 60:
        status = "High Risk"
    elif score >= 30:
        status = "Suspicious"
    else:
        status = "Low Risk"

    return {
        "risk_score": score,
        "status": status,
        "reasons": reasons
    }

#!/usr/bin/env python3
"""
Process the Fighting Sloths season ticket data and generate personalized offers.
"""

import pandas as pd
import json
import random
import math
from pathlib import Path

# Read the Excel file
excel_path = Path("/Users/adambraff/Documents/Clean data for 2026/Rhode Island Fighting Sloths season ticket data.xlsx")
df = pd.read_excel(excel_path)

# Convert dates to strings for JSON serialization
date_columns = ['date_first_purchase', 'date_last_purchase', 'cancel_date']
for col in date_columns:
    df[col] = pd.to_datetime(df[col], errors='coerce').dt.strftime('%Y-%m-%d')
    df[col] = df[col].replace('NaT', None)

# Replace NaN with None for JSON
df = df.where(pd.notnull(df), None)

def clean_for_json(obj):
    """Recursively clean a dict/list for JSON serialization (handle NaN, etc.)."""
    if isinstance(obj, dict):
        return {k: clean_for_json(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [clean_for_json(v) for v in obj]
    elif isinstance(obj, float):
        if math.isnan(obj) or math.isinf(obj):
            return None
        return obj
    elif isinstance(obj, str):
        if obj.lower() in ('nan', 'nat', 'none'):
            return None
        return obj
    else:
        return obj

def get_spend_tier(spend):
    """Categorize spend into tiers."""
    if spend is None or spend == 0:
        return 'none'
    elif spend > 15000:
        return 'high'
    elif spend > 5000:
        return 'medium'
    else:
        return 'low'

def get_risk_tier(propensity):
    """Categorize renewal propensity into risk tiers."""
    if propensity is None:
        return 'unknown'
    elif propensity < 0.4:
        return 'high'
    elif propensity < 0.7:
        return 'medium'
    else:
        return 'low'

def calculate_attendance_rate(attended, games_in_plan):
    """Calculate attendance rate as a percentage."""
    if games_in_plan == 0 or attended is None:
        return 0
    return round((attended / games_in_plan) * 100, 1)

def calculate_priority_score(row):
    """
    Calculate priority score for outreach.
    Higher score = higher priority for contact.
    """
    if row['status'] == 'Active':
        # For active members: prioritize by risk (lower propensity = higher priority)
        propensity = row['propensity_to_renew_0_to_1']
        if propensity is None:
            base_score = 50
        else:
            base_score = (1 - propensity) * 100

        # Boost for high spenders at risk
        spend = row['total_spend_last_12_months'] or 0
        if spend > 10000:
            base_score += 10

        # Boost for long tenure at risk
        if row['tenure_years'] > 5:
            base_score += 5

        # Boost for low satisfaction
        sat = row['satisfaction_score_1_to_10']
        if sat is not None and sat < 5:
            base_score += 10

        return round(base_score, 1)
    else:
        # For former members: prioritize by win-back potential
        # Higher tenure and spend = better candidate
        tenure_score = min(row['tenure_years'] * 5, 30)  # Max 30 points for tenure

        # We don't have historical spend for former members easily, use tenure as proxy
        base_score = 40 + tenure_score

        # Boost if churn reason was addressable
        if row['reason_for_churn'] == 'Cost':
            base_score += 10  # Can offer discount
        elif row['reason_for_churn'] == 'Schedule/Time':
            base_score += 5   # Can offer flexibility

        return round(base_score, 1)

def generate_active_member_offer(row):
    """Generate a personalized loyalty offer for active members."""
    name = row['full_name'].split()[0]  # First name
    spend = row['total_spend_last_12_months'] or 0
    spend_tier = get_spend_tier(spend)
    tenure = row['tenure_years']
    attendance_rate = calculate_attendance_rate(row['attended_games_last_12_months'], row['games_in_plan'])
    propensity = row['propensity_to_renew_0_to_1']
    satisfaction = row['satisfaction_score_1_to_10']
    seat_location = row['seat_location']
    ticket_plan = row['ticket_plan']

    # Build personalized offer based on tier and circumstances
    if spend_tier == 'high':
        gifts = [
            "an exclusive meet-and-greet with the players",
            "a signed team jersey of your choice",
            "a complimentary suite upgrade for you and 10 guests",
            "VIP access to our season opener with premium hospitality",
            "a behind-the-scenes tour and ice-level experience"
        ]
        gift = random.choice(gifts)

        if tenure >= 10:
            opener = f"As one of our most valued members for {tenure} incredible years"
        else:
            opener = f"As a top-tier supporter of the Fighting Sloths"

        offer = f"{opener}, we'd like to invite you to enjoy {gift}. "

        if propensity is not None and propensity < 0.6:
            offer += f"We truly value your loyalty and want to make sure you know how important you are to Sloths Nation. "

        offer += "Please reach out to your dedicated account manager to arrange this exclusive experience."

    elif spend_tier == 'medium':
        gifts = [
            "a $150 merchandise credit at the team store",
            "complimentary premium parking for the rest of the season",
            "a $100 concession credit to enjoy on us",
            "an exclusive Fighting Sloths merchandise bundle",
            "priority access to playoff tickets when available"
        ]
        gift = random.choice(gifts)

        if tenure >= 5:
            opener = f"Thank you for {tenure} wonderful seasons with the Fighting Sloths!"
        else:
            opener = f"We appreciate your continued support of the Fighting Sloths!"

        offer = f"{opener} As a token of our gratitude, we'd like to offer you {gift}. "

        if attendance_rate < 60 and row['attended_games_last_12_months'] > 0:
            offer += "We've noticed you might be missing some games - remember you can always exchange unused tickets! "

        offer += "Contact us to claim your gift."

    else:  # low spend tier
        gifts = [
            "a complimentary Fighting Sloths scarf",
            "a $25 merchandise voucher",
            "two free food vouchers for your next game",
            "a Fighting Sloths car decal and rally towel pack",
            "a discount code for 20% off at the team store"
        ]
        gift = random.choice(gifts)

        offer = f"Thanks for being part of Sloths Nation! We'd love to give you {gift} as a thank you for your support. "

        if seat_location == 'Upper Bowl' and ticket_plan == 'Full Season':
            offer += "Also, ask us about upgrade opportunities to get closer to the action! "

        offer += "Stop by the ticket office or reply to claim."

    # Add satisfaction-based note if needed
    if satisfaction is not None and satisfaction < 5:
        offer += " We'd also love to hear how we can improve your experience - your feedback matters to us."

    return offer

def generate_former_member_offer(row):
    """Generate a personalized win-back offer for former members."""
    name = row['full_name'].split()[0]  # First name
    tenure = row['tenure_years']
    reason = row['reason_for_churn']
    previous_plan = row['ticket_plan']
    previous_seats = row['seat_location']

    # Personalized opener based on tenure
    if tenure >= 8:
        opener = f"We still remember the {tenure} amazing seasons you spent with us"
    elif tenure >= 5:
        opener = f"After {tenure} great years together"
    else:
        opener = f"We miss having you as part of Sloths Nation"

    # Tailored offer based on churn reason
    if reason == 'Cost':
        offers = [
            f"we'd love to welcome you back with 30% off your first season back, plus a flexible monthly payment plan",
            f"we're offering you an exclusive returning fan rate - 25% off plus $0 down with monthly payments",
            f"we have a special Quarter Season package at 35% off, perfect for getting back into the action without a big commitment"
        ]
        offer_detail = random.choice(offers)

        if previous_plan == 'Full Season':
            offer_detail += ". We also have more affordable Half Season and Quarter Season options if that works better for your budget"

    elif reason == 'Schedule/Time':
        offers = [
            "we now offer unlimited ticket exchange - swap any game for another that works better for you, no fees",
            "our new FlexPass lets you choose which games to attend, with full exchange privileges for any conflicts",
            "we've introduced weekend-only and weeknight-only packages that might fit your schedule better"
        ]
        offer_detail = random.choice(offers)

        if previous_seats == 'Club Level' or previous_seats == 'Lower Bowl':
            offer_detail += ". We'd love to get you back in your premium seats"

    else:  # Other or unknown reason
        offers = [
            "we'd love to welcome you back with a 20% returning member discount plus a $50 merchandise credit",
            "come back to Sloths Nation! We're offering 25% off and a complimentary food & beverage package for the season",
            "we have a special Welcome Back offer: 20% off your package plus priority parking included"
        ]
        offer_detail = random.choice(offers)

    offer = f"{opener}, {offer_detail}. "

    # Add urgency or extra incentive
    extras = [
        "This offer is valid for the next 30 days.",
        "Lock in this rate before prices increase next month.",
        "Reply to this message and we'll also throw in a Fighting Sloths gift pack."
    ]
    offer += random.choice(extras)

    return offer

# Process each row and add computed fields
processed_data = []

for idx, row in df.iterrows():
    member = row.to_dict()

    # Add computed fields
    member['spend_tier'] = get_spend_tier(row['total_spend_last_12_months'])
    member['risk_tier'] = get_risk_tier(row['propensity_to_renew_0_to_1'])
    member['attendance_rate'] = calculate_attendance_rate(
        row['attended_games_last_12_months'],
        row['games_in_plan']
    )
    member['priority_score'] = calculate_priority_score(row)

    # Generate personalized offer
    if row['status'] == 'Active':
        member['personalized_offer'] = generate_active_member_offer(row)
        member['offer_type'] = 'loyalty'
    else:
        member['personalized_offer'] = generate_former_member_offer(row)
        member['offer_type'] = 'winback'

    processed_data.append(member)

# Sort by priority score (highest first)
processed_data.sort(key=lambda x: x['priority_score'], reverse=True)

# Clean all data for JSON serialization
processed_data = clean_for_json(processed_data)

# Save to JSON
output_path = Path("/Users/adambraff/fighting-sloths-nba/src/data/members.json")
with open(output_path, 'w') as f:
    json.dump(processed_data, f, indent=2)

print(f"Processed {len(processed_data)} members")
print(f"Active members: {sum(1 for m in processed_data if m['status'] == 'Active')}")
print(f"Former members: {sum(1 for m in processed_data if m['status'] == 'Former')}")
print(f"Output saved to: {output_path}")

# Print a sample offer
print("\n--- Sample Active Member Offer ---")
sample_active = next(m for m in processed_data if m['status'] == 'Active')
print(f"Name: {sample_active['full_name']}")
print(f"Spend Tier: {sample_active['spend_tier']}")
print(f"Risk Tier: {sample_active['risk_tier']}")
print(f"Offer: {sample_active['personalized_offer']}")

print("\n--- Sample Former Member Offer ---")
sample_former = next(m for m in processed_data if m['status'] == 'Former')
print(f"Name: {sample_former['full_name']}")
print(f"Churn Reason: {sample_former['reason_for_churn']}")
print(f"Offer: {sample_former['personalized_offer']}")

from database import jobs_collection, internships_collection


opportunities = [

    {
        "company": "Salesforce",
        "role": "Software Engineering AMTS",
        "qualification": "BE/B-TECH in Computer Science, Electrical, Electronics",
        "passing_year": ["2027"],
        "location": "Bengaluru, Hyderabad",
        "salary": "15 - 20 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6236",
        "type": "job"
    },

    {
        "company": "Chai Point",
        "role": "Software Development Engineering (Web)",
        "qualification": "BE/B-TECH in CS or IT",
        "passing_year": ["2027", "2026"],
        "location": "Bengaluru, India",
        "salary": "20,000/month [Stipend]",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6235",
        "type": "internship"
    },

    {
        "company": "Softobiz",
        "role": "AI Engineer Intern",
        "qualification": "BE/B-Tech/ME/M-Tech/MCA",
        "passing_year": ["2027", "2026"],
        "location": "Kochi, India",
        "salary": "5 - 6 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6234",
        "type": "internship"
    },

    {
        "company": "Deutsche Telekom",
        "role": "Intern - Non Tech",
        "qualification": "Any Graduate",
        "passing_year": ["Freshers"],
        "location": "Gurgaon, India",
        "salary": "15,000/month (Stipend) [Expected]",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6233",
        "type": "internship"
    },

    {
        "company": "Stackbinary",
        "role": "AI Engineering Intern",
        "qualification": "BE/B-TECH in CS or IT",
        "passing_year": ["2027", "2026"],
        "location": "Mumbai (Remote)",
        "salary": "Competitive Salary",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6232",
        "type": "internship"
    },

    {
        "company": "Amura",
        "role": "Trainee - Web QA",
        "qualification": "BCA/MCA/BE/B-TECH in CS or IT",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Pune, India",
        "salary": "20K/month (Expected) [Stipend] + PPO",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6231",
        "type": "internship"
    },

    {
        "company": "Joveo",
        "role": "Software Engineering Intern (Full Stack)",
        "qualification": "BE/B-Tech/ME/M-Tech",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Bengaluru, India",
        "salary": "30K-50K/Month (Stipend)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6230",
        "type": "internship"
    },

    {
        "company": "SuperKalam",
        "role": "Mobile Engineer - React Native (Internship)",
        "qualification": "Engineering degree",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Bengaluru/Remote",
        "salary": "25,000 - 40,000/month (Stipend)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6229",
        "type": "internship"
    },

    {
        "company": "Sutherland",
        "role": "New Campus Associates",
        "qualification": "UG/PG Graduate (Arts/Science/Commerce/Engineering/Pharma/MBA/MCA)",
        "passing_year": ["2026"],
        "location": "Chennai, India",
        "salary": "4 - 5 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6228",
        "type": "job"
    },

    {
        "company": "BlackRock",
        "role": "Software Engineer, Analyst",
        "qualification": "Bachelor's or Master's degree in Computer Science/Engineering",
        "passing_year": ["Experience(1-3 yrs)"],
        "location": "Mumbai, India",
        "salary": "14-20 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6227",
        "type": "job"
    },

    {
        "company": "Meta",
        "role": "ASIC Engineer, Design",
        "qualification": "Bachelor's degree in Computer Science, Computer Engineering, Electronics Engineering",
        "passing_year": ["2028", "2027"],
        "location": "Bengaluru, India",
        "salary": "34 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6214",
        "type": "job"
    },

    {
        "company": "Honeywell",
        "role": "Intern (Bachelor's)",
        "qualification": "Bachelor's degree - Engineering, Business, Computer Science",
        "passing_year": ["2027"],
        "location": "Bengaluru, India",
        "salary": "28K/Month",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6213",
        "type": "internship"
    },

    {
        "company": "Spyne",
        "role": "SDE Intern",
        "qualification": "BE/B-TECH",
        "passing_year": ["2027", "2026"],
        "location": "Gurgaon, India",
        "salary": "30,000/Month [Stipend] (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6212",
        "type": "internship"
    },

    {
        "company": "Meritshot",
        "role": "Software Engineer Intern",
        "qualification": "BE/B-TECH in CS or IT",
        "passing_year": ["2027", "2026"],
        "location": "Noida, India",
        "salary": "20k-25k/month [Stipend] (PPO - 6-8 LPA)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6211",
        "type": "internship"
    },

    {
        "company": "Swift",
        "role": "Data Analyst - Intern",
        "qualification": "Any Graduate",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Dehradun, India",
        "salary": "15,000 - 20,000/month (Stipend)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6210",
        "type": "internship"
    },

    {
        "company": "Sadhana IT Solutions",
        "role": "Software Engineer",
        "qualification": "BE/B-Tech/ME/M-Tech",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Pune/Remote",
        "salary": "30,000/Month (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6209",
        "type": "job"
    },

    {
        "company": "Emerson",
        "role": "Systems Engineer",
        "qualification": "BCA, MCA, BCS & MCS",
        "passing_year": ["2026", "2025", "2024"],
        "location": "Pune, India",
        "salary": "5-7 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6208",
        "type": "job"
    },

    {
        "company": "Jio",
        "role": "Apprentice Engineer",
        "qualification": "BE/B-TECH (E&C)",
        "passing_year": ["2026", "2025"],
        "location": "Mumbai, India",
        "salary": "4 - 5 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6207",
        "type": "job"
    },

    {
        "company": "Black & Veatch",
        "role": "Associate Engineer-Electrical Substation",
        "qualification": "Bachelor's degree in engineering",
        "passing_year": ["Experience(1+ yrs)"],
        "location": "Pune, India",
        "salary": "8 - 12 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6206",
        "type": "job"
    },

    {
        "company": "Accenture",
        "role": "Innovation Challenge - 2026",
        "qualification": "BE/B-Tech/ME/M-Tech/MCA/MSc",
        "passing_year": ["2028", "2027"],
        "location": "Online",
        "salary": "Cash Prize + Pre-Placement Interview",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6205",
        "type": "job"
    },

    {
        "company": "MTAB Technology",
        "role": "HR Executive Intern",
        "qualification": "Masters degree specializing in HR / MBA",
        "passing_year": ["2028", "2027", "2026"],
        "location": "Work-from-home/Remote",
        "salary": "4 - 6 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6203",
        "type": "internship"
    },

    {
        "company": "Sprinklr",
        "role": "UX Research Intern",
        "qualification": "Bachelor's or master's degree in HCI, Cognitive Science, Psychology, Design",
        "passing_year": ["2028", "2027"],
        "location": "Gurgaon, India",
        "salary": "90K/Month (Stipend) [Expected]",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6199",
        "type": "internship"
    },

    {
        "company": "Minfy",
        "role": "Associate Intern",
        "qualification": "Graduate/Post-Graduate",
        "passing_year": ["2027", "2026"],
        "location": "Hyderabad, India",
        "salary": "Could be paid or unpaid",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6204",
        "type": "internship"
    },

    {
        "company": "MTAB Technology",
        "role": "Backend Developer - Intern",
        "qualification": "Bachelor's or Master's degree in Computer Science, IT",
        "passing_year": ["2027", "2026"],
        "location": "Work-from-home/Remote",
        "salary": "10,000 - 15,000/Month (Stipend)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6202",
        "type": "internship"
    },

    {
        "company": "Microsoft",
        "role": "Software Engineer",
        "qualification": "Bachelor's Degree in Computer Science",
        "passing_year": ["2027", "2026", "2025"],
        "location": "Hyderabad, India",
        "salary": "40 LPA +",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6201",
        "type": "job"
    },

    {
        "company": "Sprinklr",
        "role": "Design Intern",
        "qualification": "With desired skills",
        "passing_year": ["Freshers/Experienced"],
        "location": "Gurgaon, India",
        "salary": "Company Standard",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6200",
        "type": "internship"
    },

    {
        "company": "BirlaSoft",
        "role": "Developer-Enterprise Apps",
        "qualification": "BE/B-TECH/MBA",
        "passing_year": ["2026", "2025"],
        "location": "Pune, India",
        "salary": "4 - 6 LPA (Expected)",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6198",
        "type": "job"
    },

    {
        "company": "Qualcomm",
        "role": "Software Engineer - Internship",
        "qualification": "Master's Grads",
        "passing_year": ["2025"],
        "location": "Chennai, India",
        "salary": "60,000/Month (Stipend) [Expected]",
        "apply_url": "https://thejobcompany.co.in/frontend/job_details?job_id=6197",
        "type": "internship"
    }
]


# ==========================================
# INSERT DATA
# ==========================================

added_jobs = 0
added_internships = 0
skipped = 0


for opportunity in opportunities:

    collection = (
        internships_collection
        if opportunity["type"] == "internship"
        else jobs_collection
    )


    # Avoid duplicate posts
    existing = collection.find_one({
        "apply_url": opportunity["apply_url"]
    })


    if existing:

        skipped += 1

        continue


    collection.insert_one(opportunity)


    if opportunity["type"] == "internship":
        added_internships += 1
    else:
        added_jobs += 1


print("\n================================")
print("CareerMate Opportunities Import")
print("================================")

print(f"Jobs added: {added_jobs}")
print(f"Internships added: {added_internships}")
print(f"Duplicates skipped: {skipped}")

print("================================")
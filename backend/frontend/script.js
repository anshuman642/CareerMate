// ==========================================
// CAREERMATE FRONTEND SCRIPT
// ==========================================

const API_HOST = window.location.hostname || "127.0.0.1";
const API_URL = `http://${API_HOST}:8000`;
const AI_MENTOR_API_URL = `http://${API_HOST}:8000`;
const CANDIDATE_PROFILE_KEY = "careermate_candidate_profile";
const RESUME_SKILLS_KEY = "careermate_resume_skills";
const MATCH_SKILL_CATALOG = [
    "python", "java", "javascript", "typescript", "c++", "c", "c#", "ai",
    "sql", "mongodb", "mysql", "postgresql", "fastapi", "django",
    "flask", "node.js", "react", "express", "html", "css",
    "machine learning", "deep learning", "data analysis", "data science",
    "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch",
    "power bi", "excel", "git", "github", "rest api", "docker",
    "aws", "communication", "problem solving", "data structures",
    "algorithms", "dbms", "oop", "azure", "gcp", "linux",
    "kubernetes", "figma", "php", "ruby", "swift", "kotlin",
    "angular", "vue", "next.js", "spring", "redis", "graphql"
];
let candidateProfile = readStoredCandidateProfile();
let resumeSkills = readStoredResumeSkills();

function getLoggedInUserId() {
    try {
        return JSON.parse(localStorage.getItem("user") || "null")?.id || "";
    } catch (error) {
        console.error("Logged-in user data could not be read:", error);
        return "";
    }
}

function readStoredCandidateProfile() {
    try {
        const profile = JSON.parse(localStorage.getItem(CANDIDATE_PROFILE_KEY) || "null") || {};
        const currentUserId = getLoggedInUserId();
        return profile.user_id && profile.user_id !== currentUserId
            ? {}
            : profile;
    } catch (error) {
        console.error("Saved candidate profile could not be read:", error);
        return {};
    }
}

function readStoredResumeSkills() {
    try {
        const saved = JSON.parse(localStorage.getItem(RESUME_SKILLS_KEY) || "null");
        const currentUserId = getLoggedInUserId();
        if (saved?.owner_id && saved.owner_id !== currentUserId) {
            return [];
        }
        return Array.isArray(saved?.skills) ? saved.skills : [];
    } catch (error) {
        console.error("Saved resume skill analysis could not be read:", error);
        return [];
    }
}

function saveCandidateProfile(profile) {
    candidateProfile = {
        ...profile,
        user_id: profile.user_id || getLoggedInUserId()
    };
    try {
        localStorage.setItem(CANDIDATE_PROFILE_KEY, JSON.stringify(candidateProfile));
    } catch (error) {
        console.error("Candidate profile could not be saved in this browser:", error);
    }
    updateCandidateMatchSummary();
}

function normalizeSkill(value) {
    const skill = String(value || "").trim().toLowerCase();
    const aliases = {
        "js": "javascript",
        "node": "node.js",
        "nodejs": "node.js",
        "ts": "typescript",
        "reactjs": "react",
        "scikit learn": "scikit-learn",
        "c sharp": "c#",
        "cplusplus": "c++",
        "artificial intelligence": "ai",
        "powerbi": "power bi",
        "restful api": "rest api",
        "ml": "machine learning",
        "problem-solving": "problem solving",
        "data structure": "data structures",
        "algorithm": "algorithms",
        "object oriented programming": "oop"
    };
    return aliases[skill] || skill;
}

function listSkills(value) {
    if (Array.isArray(value)) {
        return value.map(normalizeSkill).filter(Boolean);
    }
    return String(value || "")
        .split(",")
        .map(normalizeSkill)
        .filter(Boolean);
}

function getCandidateSkills() {
    return new Set([
        ...listSkills(candidateProfile.skills),
        ...listSkills(resumeSkills)
    ]);
}

function textMentionsSkill(text, skill) {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(
        `(^|[^a-z0-9+#.])${escapedSkill}($|[^a-z0-9+#.])`,
        "i"
    );
    return pattern.test(text);
}

function getOpportunityRequiredSkills(opportunity) {
    const text = [
        opportunity.role,
        opportunity.description,
        opportunity.qualification,
        Array.isArray(opportunity.skills)
            ? opportunity.skills.join(" ")
            : opportunity.skills
    ].filter(Boolean).join(" ").toLowerCase();
    const tags = listSkills(opportunity.skills);
    const recognizedTags = tags.filter(skill => MATCH_SKILL_CATALOG.includes(skill));
    const inferredSkills = MATCH_SKILL_CATALOG.filter(skill =>
        !["c", "communication", "problem solving"].includes(skill) &&
        textMentionsSkill(text, skill)
    );
    return [...new Set([...recognizedTags, ...inferredSkills])];
}

function getOpportunityMatch(opportunity) {
    const skills = getCandidateSkills();
    if (!skills.size) {
        return null;
    }

    const requiredSkills = getOpportunityRequiredSkills(opportunity);
    const matchedSkills = requiredSkills.filter(skill => skills.has(skill));
    const missingSkills = requiredSkills.filter(skill => !skills.has(skill));
    const careerGoal = String(candidateProfile.career_goal || "").trim().toLowerCase();
    const opportunityText = [
        opportunity.role,
        opportunity.description,
        opportunity.skills
    ].flat().filter(Boolean).join(" ").toLowerCase();
    const goalWords = careerGoal.match(/[a-z0-9+#.]{3,}/g) || [];
    const goalMatches = goalWords.some(word => opportunityText.includes(word));
    const batch = String(candidateProfile.passout_year || "");
    const listedYears = Array.isArray(opportunity.passing_year)
        ? opportunity.passing_year.map(String)
        : opportunity.passing_year
            ? [String(opportunity.passing_year)]
            : [];
    const explicitYears = listedYears.filter(year => /^20\d{2}$/.test(year));
    const batchEligible = !batch || !explicitYears.length || explicitYears.includes(batch);

    let score;
    if (requiredSkills.length) {
        score = Math.round(
            (matchedSkills.length / requiredSkills.length) * 85 + (goalMatches ? 15 : 0)
        );
    } else {
        score = goalMatches ? 75 : 50;
    }
    if (!batchEligible) {
        score = Math.min(score, 20);
    }

    return { score, matchedSkills, missingSkills, requiredSkills, batchEligible };
}

function sortByCandidateMatch(opportunities) {
    return [...opportunities].sort((first, second) => {
        const firstMatch = getOpportunityMatch(first);
        const secondMatch = getOpportunityMatch(second);
        return (secondMatch?.score ?? -1) - (firstMatch?.score ?? -1);
    });
}

function updateCandidateMatchSummary() {
    const message = document.getElementById("opportunityMatchMessage");
    if (!message) {
        return;
    }

    const profileSkills = listSkills(candidateProfile.skills);
    const savedResumeSkills = listSkills(resumeSkills);
    const sources = [];
    if (profileSkills.length) {
        sources.push(`profile: ${profileSkills.length} skills`);
    }
    if (savedResumeSkills.length) {
        sources.push(`resume: ${savedResumeSkills.length} skills`);
    }

    if (!sources.length) {
        message.textContent =
            "Add your skills in your profile or upload a PDF resume to see match percentages and skill gaps.";
        return;
    }

    const batch = candidateProfile.passout_year
        ? ` · Passout year: ${candidateProfile.passout_year}`
        : "";
    message.textContent =
        `Estimated keyword matches use ${sources.join(" + ")}; listings are ranked by score. Missing skills are clues, not confirmed requirements or a hiring prediction.${batch}`;

    const year = String(candidateProfile.passout_year || "");
    const yearFilter = document.getElementById("jobPassoutYear") ||
        document.getElementById("internshipPassoutYear");
    if (yearFilter && !yearFilter.value &&
        Array.from(yearFilter.options).some(option => option.value === year)) {
        yearFilter.value = year;
    }
}

async function loadCandidateContext() {
    updateCandidateMatchSummary();
    const token = localStorage.getItem("access_token");
    if (!token) {
        updateCandidateMatchSummary();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/profile`, {
            headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }
        });
        if (response.status === 404) {
            updateCandidateMatchSummary();
            return;
        }
        const data = await readResponse(response);
        if (!response.ok) {
            console.warn("Could not load profile for personalized matches:", data.detail);
            updateCandidateMatchSummary();
            return;
        }

        saveCandidateProfile(data);
        const year = String(data.passout_year || "");
        const yearFilter = document.getElementById("jobPassoutYear") ||
            document.getElementById("internshipPassoutYear");
        if (yearFilter && Array.from(yearFilter.options).some(option => option.value === year)) {
            yearFilter.value = year;
        }
        filterJobs();
        filterInternships();
    } catch (error) {
        console.error("Could not load profile for personalized matches:", error);
        updateCandidateMatchSummary();
    }
}

async function readResponse(response) {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        return response.json();
    }

    return {
        detail: await response.text()
    };
}


// ==========================================
// REGISTER
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name =
            document.getElementById("name").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("registerMessage");

        const button =
            registerForm.querySelector("button");


        message.textContent = "";


        // Password validation

        if (password !== confirmPassword) {

            message.textContent =
                "Passwords do not match.";

            message.style.color = "red";

            return;
        }


        // Disable button

        button.disabled = true;
        button.textContent = "Creating Account...";


        try {

            const response = await fetch(
                `${API_URL}/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password,
                        confirm_password: confirmPassword
                    })
                }
            );


            const data = await readResponse(response);


            if (!response.ok) {

                message.textContent =
                    data.detail || "Registration failed.";

                message.style.color = "red";

                button.disabled = false;
                button.textContent = "Create Account";

                return;
            }


            // Registration successful

            message.textContent =
                "Registration successful! Redirecting to login...";

            message.style.color = "green";


            setTimeout(function () {

                window.location.href = "login.html";

            }, 1200);


        } catch (error) {

            console.error(
                "Registration Error:",
                error
            );

            message.textContent =
                "Cannot connect to server. Please make sure backend is running.";

            message.style.color = "red";

            button.disabled = false;
            button.textContent = "Create Account";
        }

    });

}


// ==========================================
// LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        const message =
            document.getElementById("loginMessage");

        const button =
            loginForm.querySelector("button");


        if (!email || !password) {
            message.textContent = "Please enter email and password.";
            message.style.color = "red";
            return;
        }

        message.textContent = "Logging in...";
        message.style.color = "#64748b";

        button.disabled = true;
        button.textContent = "Logging in...";


        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );


            const data = await readResponse(response);


            // Login failed

            if (!response.ok) {

                message.textContent =
                    data.detail || "Invalid email or password.";

                message.style.color = "red";

                button.disabled = false;
                button.textContent = "Login";

                return;
            }


            // ==========================================
            // SAVE JWT
            // ==========================================

            localStorage.setItem(
                "access_token",
                data.access_token
            );


            // ==========================================
            // SAVE USER
            // ==========================================

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );


            message.textContent =
                "Login successful! Redirecting...";

            message.style.color = "green";


            // ==========================================
            // GO TO DASHBOARD
            // ==========================================

            setTimeout(function () {

                window.location.href =
                    "dashboard.html";

            }, 1000);


        } catch (error) {

            console.error(
                "Login Error:",
                error
            );

            message.textContent =
                "Cannot connect to server.";

            message.style.color = "red";

            button.disabled = false;
            button.textContent = "Login";
        }

    });

}


// ==========================================
// DASHBOARD
// ==========================================

const welcomeText =
    document.getElementById("welcomeText");

const navUserName =
    document.getElementById("navUserName");


if (welcomeText || navUserName) {

    const token =
        localStorage.getItem("access_token");

    const storedUser =
        localStorage.getItem("user");


    // No login

    if (!token || !storedUser) {

        window.location.href =
            "login.html";

    } else {

        try {

            const user =
                JSON.parse(storedUser);


            // User name

            if (welcomeText) {

                welcomeText.textContent =
                    `Hello, ${user.name} 👋`;

            }


            if (navUserName) {

                navUserName.textContent =
                    user.name;

            }


            // Load profile

            loadDashboardProfile();


        } catch (error) {

            console.error(
                "User data error:",
                error
            );


            localStorage.removeItem(
                "user"
            );

            localStorage.removeItem(
                "access_token"
            );


            window.location.href =
                "login.html";

        }

    }

}


// ==========================================
// LOAD DASHBOARD PROFILE
// ==========================================

async function loadDashboardProfile() {

    const token =
        localStorage.getItem("access_token");


    if (!token) {

        window.location.href =
            "login.html";

        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/profile`,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`,

                        "Accept":
                            "application/json"
                    }
                }
            );


        const data =
            await response.json();


        // ==========================================
        // PROFILE NOT CREATED
        // ==========================================

        if (response.status === 404) {

            updateProfileCompletion(0);

            const status =
                document.getElementById(
                    "profileStatus"
                );

            if (status) {

                status.textContent =
                    "Complete your profile to get personalized recommendations.";

            }


            return;
        }


        if (!response.ok) {

            console.error(
                "Profile error:",
                data
            );

            return;
        }


        // ==========================================
        // SHOW PROFILE
        // ==========================================

        document.getElementById(
            "dashboardCourse"
        ).textContent =
            data.course || "Not added";


        document.getElementById(
            "dashboardBranch"
        ).textContent =
            data.branch || "Not added";


        document.getElementById(
            "dashboardYear"
        ).textContent =
            data.passout_year || "Not added";


        document.getElementById(
            "dashboardGoal"
        ).textContent =
            data.career_goal || "Not added";


        document.getElementById(
            "dashboardSkills"
        ).textContent =
            data.skills || "Not added";


        // ==========================================
        // COMPLETION
        // ==========================================

        let completed = 0;

        const fields = [
            data.course,
            data.branch,
            data.passout_year,
            data.skills,
            data.career_goal
        ];


        fields.forEach(function(field) {

            if (
                field !== null &&
                field !== undefined &&
                String(field).trim() !== ""
            ) {

                completed++;

            }

        });


        const percentage =
            Math.round(
                (completed / fields.length) * 100
            );


        updateProfileCompletion(
            percentage
        );


        const status =
            document.getElementById(
                "profileStatus"
            );


        if (status) {

            status.textContent =
                "Your career profile is ready.";

        }


        const buttonText =
            document.getElementById(
                "profileButtonText"
            );


        if (buttonText) {

            buttonText.textContent =
                "Edit Profile";

        }


    } catch (error) {

        console.error(
            "Dashboard profile error:",
            error
        );

    }

}


// ==========================================
// PROFILE COMPLETION UI
// ==========================================

function updateProfileCompletion(
    percentage
) {

    const percentageElement =
        document.getElementById(
            "profilePercentage"
        );


    const progressElement =
        document.getElementById(
            "profileProgress"
        );


    if (percentageElement) {

        percentageElement.textContent =
            `${percentage}%`;

    }


    if (progressElement) {

        progressElement.style.width =
            `${percentage}%`;

    }

}


// ==========================================
// NAVIGATION
// ==========================================

function openProfile() {

    window.location.href =
        "profile.html";

}


function openResume() {

     window.location.href = "resume-upload.html";

}


function openJobs() {

    alert(
        "Jobs module coming next."
    );

}


function openInternships() {

    alert(
        "Internships module coming next."
    );

}


function openRoadmap() {

    window.location.href = "learning-roadmap.html";

}
// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem(
        "access_token"
    );

    localStorage.removeItem(
        "user"
    );

    window.location.href =
        "login.html";
}


// ==========================================
// CHATBOT OPEN / CLOSE
// ==========================================

function toggleChat() {

    const chat =
        document.getElementById("aiChatbot");

    const toggle =
        document.getElementById("chatToggle");


    if (!chat || !toggle) {
        return;
    }

    chat.hidden = !chat.hidden;
    toggle.hidden = !chat.hidden;
    toggle.setAttribute("aria-expanded", String(!chat.hidden));

    if (!chat.hidden) {
        document.getElementById("chatInput")?.focus();
    }
}


// ==========================================
// CHAT MESSAGE
// ==========================================

let mentorConversation = [];

function getMentorLanguage() {
    return document.getElementById("miniMentorLanguage")?.value ||
        document.getElementById("mentorLanguage")?.value ||
        "auto";
}

function formatMentorError(value) {
    if (typeof value === "string" && value.trim()) {
        return value.trim();
    }
    if (Array.isArray(value)) {
        return value.map(formatMentorError).filter(Boolean).join("; ");
    }
    if (value && typeof value === "object") {
        for (const key of ["detail", "message", "error", "msg"]) {
            if (value[key] !== undefined) {
                const formatted = formatMentorError(value[key]);
                if (formatted) {
                    return formatted;
                }
            }
        }
        try {
            return JSON.stringify(value);
        } catch (error) {
            console.error("Could not format the AI Mentor error response:", error);
        }
    }
    return "";
}

function getMentorErrorMessage(data, status) {
    const message = formatMentorError(data?.error || data?.detail) ||
        `The mentor could not respond (HTTP ${status}).`;
    if (message.includes("503") || message.toLowerCase().includes("high demand")) {
        return "The AI service is busy right now. Please try again in a few seconds.";
    }
    return message;
}

async function readMentorResponse(response, onText) {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/event-stream")) {
        const data = await readResponse(response);
        if (!response.ok || !data.success) {
            throw new Error(getMentorErrorMessage(data, response.status));
        }
        onText(data.answer || "");
        return data.answer || "";
    }

    if (!response.ok) {
        const data = await readResponse(response);
        throw new Error(getMentorErrorMessage(data, response.status));
    }
    if (!response.body) {
        throw new Error("Streaming is unavailable in this browser. Please reload and try again.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    let answer = "";

    function processEvent(eventText) {
        const payload = eventText
            .split(/\r?\n/)
            .filter(line => line.startsWith("data:"))
            .map(line => line.slice(5).trim())
            .join("\n");
        if (!payload) {
            return;
        }
        let event;
        try {
            event = JSON.parse(payload);
        } catch (error) {
            throw new Error("The AI service sent an invalid streaming response.");
        }
        if (event.error) {
            throw new Error(formatMentorError(event.error) || "The mentor could not respond.");
        }
        if (typeof event.text === "string" && event.text) {
            answer += event.text;
            onText(event.text);
        }
    }

    while (true) {
        const { value, done } = await reader.read();
        pending += decoder.decode(value || new Uint8Array(), { stream: !done });
        const events = pending.split(/\r?\n\r?\n/);
        pending = events.pop() || "";
        events.forEach(processEvent);
        if (done) {
            break;
        }
    }
    if (pending.trim()) {
        processEvent(pending);
    }
    if (!answer) {
        throw new Error("The mentor returned an empty response. Please try again.");
    }
    return answer;
}

async function sendMessage(messageOverride) {
    const input =
        document.getElementById("chatInput");

    const chatBody =
        document.getElementById("chatBody");

    const sendButton =
        document.getElementById("miniChatSend");

    if (!input || !chatBody || !sendButton || sendButton.disabled) {
        return;
    }

    const message =
        (messageOverride ?? input.value).trim();

    if (!message) {
        input.focus();
        return;
    }

    const userMessage =
        document.createElement("div");
    userMessage.className =
        "user-message";
    userMessage.textContent =
        message;
    chatBody.appendChild(userMessage);
    input.value = "";
    sendButton.disabled = true;

    const typingMessage = document.createElement("div");
    typingMessage.className = "mini-chat-typing";
    typingMessage.textContent = "CareerMate is thinking...";
    chatBody.appendChild(typingMessage);
    chatBody.scrollTop = chatBody.scrollHeight;

    try {
        const headers = { "Content-Type": "application/json" };
        const token = localStorage.getItem("access_token");
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${AI_MENTOR_API_URL}/ai-mentor`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                message,
                history: mentorConversation.slice(-6),
                language: getMentorLanguage(),
                stream: true
            })
        });
        let responseBubble;
        const answer = await readMentorResponse(response, text => {
            if (!responseBubble) {
                typingMessage.remove();
                responseBubble = addChatMessage("", "ai-message");
            }
            responseBubble.textContent += text;
            chatBody.scrollTop = chatBody.scrollHeight;
        });
        mentorConversation.push(
            { role: "user", content: message },
            { role: "assistant", content: answer }
        );
        mentorConversation = mentorConversation.slice(-10);
    } catch (error) {
        console.error("AI Mentor Error:", error);
        const detail = formatMentorError(error?.message || error) ||
            "Please try again in a moment.";
        addChatMessage(`AI Mentor: ${detail}`, "ai-message");
    } finally {
        typingMessage.remove();
        sendButton.disabled = false;
        input.focus();
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

function addChatMessage(message, className) {
    const chatBody = document.getElementById("chatBody");
    if (!chatBody) {
        return;
    }

    const element = document.createElement("div");
    element.className = className;
    element.textContent = message;
    chatBody.appendChild(element);
    chatBody.scrollTop = chatBody.scrollHeight;
    return element;
}

function askMentor(question) {
    sendMessage(question);
}

const miniChatForm = document.getElementById("miniChatForm");
if (miniChatForm) {
    miniChatForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendMessage();
    });
}

// ==========================================
// STUDENT PROFILE
// ==========================================

const profileForm =
    document.getElementById("profileForm");

if (profileForm) {

    // ==========================================
    // LOAD EXISTING PROFILE
    // ==========================================

    async function loadProfile() {

        const token =
            localStorage.getItem("access_token");

        const message =
            document.getElementById("profileMessage");


        if (!token) {

            window.location.href =
                "login.html";

            return;
        }


        try {

            const response = await fetch(
                `${API_URL}/profile`,
                {
                    method: "GET",

                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json"
                    }
                }
            );


            const data =
                await response.json();


            // Profile doesn't exist yet

            if (response.status === 404) {

                message.textContent =
                    "Please complete your profile.";

                message.style.color =
                    "orange";

                return;
            }


            if (!response.ok) {

                message.textContent =
                    data.detail || "Unable to load profile.";

                message.style.color =
                    "red";

                return;
            }


            // Fill existing profile

           // Course
document.getElementById("course").value =
    data.course || "";


// Generate branches and select saved branch
updateBranches(data.branch || "");


// Passout year
document.getElementById("passoutYear").value =
    data.passout_year || "";


// Career goal
document.getElementById("careerGoal").value =
    data.career_goal || "";


// Skills
const savedSkills =
    (data.skills || "")
        .split(",")
        .map(skill => skill.trim());


document
    .querySelectorAll('input[name="skills"]')
    .forEach(function(checkbox) {

        checkbox.checked =
            savedSkills.includes(checkbox.value);

    });

            saveCandidateProfile({
                course: data.course || "",
                branch: data.branch || "",
                passout_year: data.passout_year || "",
                skills: data.skills || "",
                career_goal: data.career_goal || ""
            });

            message.textContent =
                "Profile loaded successfully.";

            message.style.color =
                "green";


        } catch (error) {

            console.error(
                "Profile load error:",
                error
            );

            message.textContent =
                "Cannot connect to backend.";

            message.style.color =
                "red";
        }
    }


    // ==========================================
    // SAVE / UPDATE PROFILE
    // ==========================================

    profileForm.addEventListener(
        "submit",
        async function(event) {

            event.preventDefault();


            const token =
                localStorage.getItem("access_token");

            const message =
                document.getElementById("profileMessage");

            const button =
                profileForm.querySelector("button");


            if (!token) {

                window.location.href =
                    "login.html";

                return;
            }


            const course =
                document.getElementById("course").value.trim();

            const branch =
                document.getElementById("branch").value.trim();

            const passoutYear =
                Number(
                    document.getElementById("passoutYear").value
                );

            const selectedSkills =
    document.querySelectorAll(
        'input[name="skills"]:checked'
    );

                const skills =
             Array.from(selectedSkills)
        .map(skill => skill.value)
        .join(", ");
          if (!skills) {

    message.textContent =
        "Please select at least one skill.";

    message.style.color = "red";

    return;
}
            const careerGoal =
                document.getElementById("careerGoal").value.trim();


            button.disabled = true;

            button.textContent =
                "Saving...";


            try {

                const response = await fetch(
                    `${API_URL}/profile`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },

                        body: JSON.stringify({

                            course: course,

                            branch: branch,

                            passout_year: passoutYear,

                            skills: skills,

                            career_goal: careerGoal

                        })
                    }
                );


                const data =
                    await response.json();


                if (!response.ok) {

                    message.textContent =
                        data.detail || "Profile save failed.";

                    message.style.color =
                        "red";

                    button.disabled = false;

                    button.textContent =
                        "Save Profile";

                    return;
                }


                message.textContent =
                    data.message;

                message.style.color =
                    "green";

                saveCandidateProfile({
                    course,
                    branch,
                    passout_year: passoutYear,
                    skills,
                    career_goal: careerGoal
                });

                button.disabled = false;

                button.textContent =
                    "Update Profile";


            } catch (error) {

                console.error(
                    "Profile save error:",
                    error
                );

                message.textContent =
                    "Cannot connect to backend.";

                message.style.color =
                    "red";

                button.disabled = false;

                button.textContent =
                    "Save Profile";
            }

        }
    );


    // Load profile when page opens

    loadProfile();
}
// ==========================================
// DYNAMIC COURSE / BRANCH
// ==========================================

const courseSelect = document.getElementById("course");
const branchSelect = document.getElementById("branch");


const branches = {

    "B.Tech": [
        "Computer Science & Engineering",
        "Information Technology",
        "Artificial Intelligence",
        "AI & Machine Learning",
        "Data Science",
        "Electronics & Communication",
        "Electrical Engineering",
        "Mechanical Engineering",
        "Civil Engineering",
        "Chemical Engineering",
        "Other"
    ],

    "M.Tech": [
        "Computer Science & Engineering",
        "Artificial Intelligence",
        "Data Science",
        "Cyber Security",
        "Structural Engineering",
        "Mechanical Engineering",
        "Electrical Engineering",
        "Other"
    ],

    "BCA": [
        "Computer Applications",
        "Computer Science",
        "Information Technology",
        "Data Science",
        "Artificial Intelligence",
        "Other"
    ],

    "MCA": [
        "Computer Applications",
        "Software Development",
        "Data Science",
        "Artificial Intelligence",
        "Cyber Security",
        "Cloud Computing",
        "Other"
    ],

    "B.Sc": [
        "Computer Science",
        "Information Technology",
        "Data Science",
        "Mathematics",
        "Physics",
        "Chemistry",
        "Biotechnology",
        "Zoology",
        "Botany",
        "Other"
    ],

    "M.Sc": [
        "Computer Science",
        "Data Science",
        "Mathematics",
        "Physics",
        "Chemistry",
        "Biotechnology",
        "Zoology",
        "Botany",
        "Other"
    ],

    "BBA": [
        "General",
        "Finance",
        "Marketing",
        "Human Resources",
        "International Business",
        "Other"
    ],

    "MBA": [
        "Finance",
        "Marketing",
        "Human Resources",
        "Operations",
        "Business Analytics",
        "Information Technology",
        "International Business",
        "Other"
    ],

    "B.Com": [
        "General",
        "Accounting",
        "Finance",
        "Banking",
        "Taxation",
        "Other"
    ],

    "M.Com": [
        "Commerce",
        "Accounting",
        "Finance",
        "Banking",
        "Taxation",
        "Other"
    ],

    "BA": [
        "English",
        "Hindi",
        "Economics",
        "Political Science",
        "History",
        "Sociology",
        "Psychology",
        "Other"
    ],

    "MA": [
        "English",
        "Hindi",
        "Economics",
        "Political Science",
        "History",
        "Sociology",
        "Psychology",
        "Other"
    ],

    "Diploma": [
        "Computer Science",
        "Information Technology",
        "Mechanical Engineering",
        "Civil Engineering",
        "Electrical Engineering",
        "Electronics Engineering",
        "Other"
    ],

    "PhD": [
        "Computer Science",
        "Engineering",
        "Management",
        "Science",
        "Commerce",
        "Arts",
        "Other"
    ],

    "Other": [
        "Other"
    ]
};


function updateBranches(selectedBranch = "") {

    if (!courseSelect || !branchSelect) {
        return;
    }

    const selectedCourse = courseSelect.value;

    branchSelect.innerHTML =
        '<option value="">Select Branch / Specialization</option>';


    if (!selectedCourse || !branches[selectedCourse]) {

        branchSelect.disabled = true;

        return;
    }


    branchSelect.disabled = false;


    branches[selectedCourse].forEach(function(branch) {

        const option =
            document.createElement("option");

        option.value = branch;
        option.textContent = branch;

        if (branch === selectedBranch) {
            option.selected = true;
        }

        branchSelect.appendChild(option);

    });
}


if (courseSelect) {

    courseSelect.addEventListener(
        "change",
        function() {

            updateBranches();

        }
    );
}// ==========================================
// HOME PAGE
// ==========================================

const homeUserName =
    document.getElementById("homeUserName");


if (homeUserName) {

    const token =
        localStorage.getItem("access_token");

    const storedUser =
        localStorage.getItem("user");

    const guestActions =
        document.getElementById("homeGuestActions");

    const accountActions =
        document.getElementById("homeAccountActions");

    const startLink =
        document.getElementById("homeStartLink");

    if (token && storedUser) {

        try {

            const user =
                JSON.parse(storedUser);

            if (!user || typeof user.name !== "string" || !user.name.trim()) {
                throw new Error("Saved user data is missing a name.");
            }

            homeUserName.textContent =
                `Hi, ${user.name}`;

            if (guestActions) {
                guestActions.hidden = true;
            }
            if (accountActions) {
                accountActions.hidden = false;
            }
            if (startLink) {
                startLink.href = "dashboard.html";
                startLink.innerHTML = 'Open your dashboard <span aria-hidden="true">→</span>';
            }

        } catch (error) {

            console.error(
                "Home user error:",
                error
            );

            localStorage.removeItem("user");
            localStorage.removeItem("access_token");

        }

    }

}


// ==========================================
// LOAD JOBS + INTERNSHIPS
// ==========================================

async function loadHomeOpportunities() {

    try {

        const [
            jobsResponse,
            internshipsResponse
        ] = await Promise.all([

            fetch(`${API_URL}/jobs`),

            fetch(`${API_URL}/internships`)

        ]);


        const jobsData =
            await jobsResponse.json();

        const internshipsData =
            await internshipsResponse.json();


        // Counts

        const jobCount =
            document.getElementById(
                "jobCount"
            );

        const internshipCount =
            document.getElementById(
                "internshipCount"
            );


        if (jobCount) {

            jobCount.textContent =
                jobsData.count || 0;

        }


        if (internshipCount) {

            internshipCount.textContent =
                internshipsData.count || 0;

        }


        // Render

        renderJobs(
            jobsData.jobs || []
        );

        renderInternships(
            internshipsData.internships || []
        );


        // Recommended

        renderRecommended(
            jobsData.jobs || [],
            internshipsData.internships || []
        );


    } catch (error) {

        console.error(
            "Opportunity loading error:",
            error
        );


        showHomeError(
            "Unable to load jobs and internships."
        );

    }

}


// ==========================================
// JOB CARD
// ==========================================

function createOpportunityCard(
    opportunity,
    type
) {

    const card =
        document.createElement("div");

    card.className =
        "opportunity-card";


    const skills =
        Array.isArray(
            opportunity.skills
        )
            ? opportunity.skills
            : [];


    const skillsHTML =
        skills
            .slice(0, 4)
            .map(
                skill =>
                    `<span>${escapeHTML(skill)}</span>`
            )
            .join("");

    const applyUrl = getSafeHttpUrl(opportunity.apply_url);
    const isExternal = Boolean(opportunity.external);
    const sourceName = opportunity.source || "Original listing";
    const passingYear = (Array.isArray(opportunity.passing_year)
        ? opportunity.passing_year.join(", ")
        : opportunity.passing_year) || "Batch eligibility not specified";

    card.innerHTML = `

        <div class="opportunity-top">

            <div class="company-icon">
                ${type === "job" ? "💼" : "🎓"}
            </div>

            <span class="opportunity-type">
                ${type === "job" ? "Job" : "Internship"}
            </span>

        </div>


        <h3>
            ${escapeHTML(opportunity.role || "Opportunity")}
        </h3>


        <p class="company-name">
            ${escapeHTML(opportunity.company || "Company")}
        </p>


        <div class="opportunity-info">

            <span>
                📍 ${escapeHTML(opportunity.location || "India")}
            </span>

            <span>
                🎓 ${escapeHTML(
                    passingYear
                )}
            </span>

        </div>


        <div class="salary">

            💰 ${escapeHTML(
                opportunity.salary || "Company Standard"
            )}

        </div>


        <div class="skill-tags">

            ${skillsHTML}

        </div>


        ${renderOpportunityMatch(opportunity, "match-score")}


        <div class="opportunity-actions">

            ${applyUrl
                ? `<a href="${escapeHTML(applyUrl)}" target="_blank" rel="noopener noreferrer">${isExternal ? `Source: ${escapeHTML(sourceName)}` : "View listing"}</a>`
                : `<span class="apply-unavailable" aria-disabled="true">Listing unavailable</span>`
            }


            ${applyUrl
                ? `<a class="apply-btn" href="${escapeHTML(applyUrl)}" target="_blank" rel="noopener noreferrer">Apply Now</a>`
                : `<span class="apply-unavailable" aria-disabled="true">Apply link unavailable</span>`
            }

        </div>

    `;


    return card;

}


// ==========================================
// RENDER JOBS
// ==========================================

function renderJobs(jobs) {

    const container =
        document.getElementById(
            "jobsContainer"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (!jobs.length) {

        container.innerHTML = `

            <div class="empty-card">

                💼

                <h3>
                    No jobs available yet
                </h3>

                <p>
                    New opportunities will appear here.
                </p>

            </div>

        `;

        return;
    }


    sortByCandidateMatch(jobs)
        .slice(0, 6)
        .forEach(job => {

            container.appendChild(
                createOpportunityCard(
                    job,
                    "job"
                )
            );

        });

}


// ==========================================
// RENDER INTERNSHIPS
// ==========================================

function renderInternships(
    internships
) {

    const container =
        document.getElementById(
            "internshipsContainer"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (!internships.length) {

        container.innerHTML = `

            <div class="empty-card">

                🎓

                <h3>
                    No internships available yet
                </h3>

                <p>
                    New internships will appear here.
                </p>

            </div>

        `;

        return;
    }


    sortByCandidateMatch(internships)
        .slice(0, 6)
        .forEach(internship => {

            container.appendChild(
                createOpportunityCard(
                    internship,
                    "internship"
                )
            );

        });

}


// ==========================================
// RECOMMENDED
// ==========================================

function renderRecommended(
    jobs,
    internships
) {

    const container =
        document.getElementById(
            "recommendedJobs"
        );


    if (!container) {
        return;
    }


    const opportunities = sortByCandidateMatch([
        ...jobs.map(job => ({ ...job, opportunityType: "job" })),
        ...internships.map(internship => ({
            ...internship,
            opportunityType: "internship"
        }))
    ]);


    container.innerHTML = "";


    if (!opportunities.length) {

        container.innerHTML = `

            <div class="empty-card">

                🎯

                <h3>
                    Complete your profile
                </h3>

                <p>
                    We'll recommend opportunities
                    based on your skills and career goal.
                </p>

            </div>

        `;

        return;

    }


    opportunities
        .slice(0, 3)
        .forEach(opportunity => {

            const type =
                (opportunity.opportunityType || opportunity.type) &&
                (opportunity.opportunityType || opportunity.type).toLowerCase() === "job"
                    ? "job"
                    : "internship";


            container.appendChild(
                createOpportunityCard(
                    opportunity,
                    type
                )
            );

        });

}


// ==========================================
// OPPORTUNITY MATCH
// ==========================================

function renderOpportunityMatch(opportunity, className) {
    const match = getOpportunityMatch(opportunity);
    if (!match) {
        return `
            <div class="${className}">
                <strong>Personal match unavailable</strong>
                <p class="match-gap-note">
                    Add your profile skills or analyze a resume to calculate a match.
                    <a href="profile.html">Complete profile</a> ·
                    <a href="resume-upload.html">Analyze resume</a>
                </p>
            </div>
        `;
    }

    const batchNote = match.batchEligible
        ? ""
        : `<p class="match-gap-note">Your passout year is not listed as eligible.</p>`;
    const gapMarkup = match.missingSkills.length
        ? `<p class="match-gap-note">Not found in your profile/resume (verify manually): ${
            match.missingSkills.slice(0, 5).map(escapeHTML).join(", ")
        }</p>`
        : match.requiredSkills.length
            ? `<p class="match-gap-note">All detected listing skills appear in your profile/resume.</p>`
            : `<p class="match-gap-note">Few skills were listed; score also considers your career goal.</p>`;

    return `
        <div class="${className}">
            🎯 <strong>${match.score}% profile match</strong>
            <span> · ${match.matchedSkills.length}/${match.requiredSkills.length} listed skills found</span>
            ${batchNote}
            ${gapMarkup}
        </div>
    `;
}


// ==========================================
// SEARCH
// ==========================================

function searchOpportunities() {

    const input =
        document.getElementById(
            "searchInput"
        );


    if (!input) {
        return;
    }


    const query =
        input.value
            .trim()
            .toLowerCase();


    const cards =
        document.querySelectorAll(
            ".opportunity-card"
        );


    cards.forEach(card => {

        const text =
            card.textContent
                .toLowerCase();


        if (!query || text.includes(query)) {

            card.style.display =
                "block";

        } else {

            card.style.display =
                "none";

        }

    });

}


// ==========================================
// APPLY
// ==========================================

function applyOpportunity(
    url
) {

    if (!url || url === "#") {

        alert(
            "Application link is not available."
        );

        return;

    }


    window.open(
        url,
        "_blank"
    );

}


// ==========================================
// HTML ESCAPE
// ==========================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value;

    return div.innerHTML;

}

function getSafeHttpUrl(value) {
    try {
        const url = new URL(String(value || ""));
        return url.protocol === "https:" || url.protocol === "http:"
            ? url.href
            : "";
    } catch (error) {
        return "";
    }
}


// ==========================================
// HOME ERROR
// ==========================================

function showHomeError(
    message
) {

    const containers = [

        document.getElementById(
            "jobsContainer"
        ),

        document.getElementById(
            "internshipsContainer"
        ),

        document.getElementById(
            "recommendedJobs"
        )

    ];


    containers.forEach(container => {

        if (container) {

            container.innerHTML = `

                <div class="empty-card">

                    ⚠️

                    <h3>
                        ${message}
                    </h3>

                    <p>
                        Please make sure the CareerMate
                        backend is running.
                    </p>

                </div>

            `;

        }

    });

}
// ==========================================
// DASHBOARD
// ==========================================

const dashboardOpportunities =
    document.getElementById(
        "dashboardOpportunities"
    );


if (dashboardOpportunities) {

    loadDashboardOpportunities();

    loadDashboardUser();

}


async function loadDashboardOpportunities() {

    try {

        const [
            jobsResponse,
            internshipsResponse
        ] = await Promise.all([

            fetch(`${API_URL}/jobs`),

            fetch(`${API_URL}/internships`)

        ]);


        const jobsData =
            await jobsResponse.json();


        const internshipsData =
            await internshipsResponse.json();


        const jobs =
            jobsData.jobs || [];


        const internships =
            internshipsData.internships || [];


        const opportunities = [

            ...jobs.map(job => ({
                ...job,
                opportunityType: "job"
            })),

            ...internships.map(internship => ({
                ...internship,
                opportunityType: "internship"
            }))

        ];


        // Latest first

        opportunities.reverse();


        dashboardOpportunities.innerHTML = "";


        if (!opportunities.length) {

            dashboardOpportunities.innerHTML = `

                <div class="loading-card">

                    <div style="font-size:35px;">
                        🔎
                    </div>

                    <h3>
                        No opportunities yet
                    </h3>

                    <p>
                        New jobs and internships will
                        appear here.
                    </p>

                </div>

            `;

            return;

        }


        opportunities
            .slice(0, 6)
            .forEach(opportunity => {

                dashboardOpportunities
                    .appendChild(
                        createDashboardOpportunityCard(
                            opportunity
                        )
                    );

            });


    } catch (error) {

        console.error(
            "Dashboard opportunities error:",
            error
        );


        dashboardOpportunities.innerHTML = `

            <div class="loading-card">

                ⚠️

                <h3>
                    Cannot connect to CareerMate backend
                </h3>

                <p>
                    Please make sure FastAPI is running
                    on port 8000.
                </p>

            </div>

        `;

    }

}


// ==========================================
// DASHBOARD USER
// ==========================================

function loadDashboardUser() {

    const storedUser =
        localStorage.getItem("user");


    const token =
        localStorage.getItem(
            "access_token"
        );


    if (!storedUser || !token) {

        window.location.href =
            "login.html";

        return;

    }


    try {

        const user =
            JSON.parse(storedUser);


        const sidebarUserName =
            document.getElementById(
                "sidebarUserName"
            );


        const navUserName =
            document.getElementById(
                "navUserName"
            );


        const welcomeText =
            document.getElementById(
                "welcomeText"
            );


        if (sidebarUserName) {

            sidebarUserName.textContent =
                user.name;

        }


        if (navUserName) {

            navUserName.textContent =
                user.name;

        }


        if (welcomeText) {

            welcomeText.textContent =
                `Welcome back, ${user.name} 👋`;

        }


    } catch (error) {

        console.error(
            "Dashboard user error:",
            error
        );

        logout();

    }

}


// ==========================================
// DASHBOARD OPPORTUNITY CARD
// ==========================================

function createDashboardOpportunityCard(
    opportunity
) {

    const card =
        document.createElement("div");


    card.className =
        "dashboard-opportunity-card";


    const isJob =
        opportunity.opportunityType === "job";


    const type =
        isJob
            ? "Job"
            : "Internship";


    const icon =
        isJob
            ? "💼"
            : "🎓";


    const skills =
        Array.isArray(
            opportunity.skills
        )
            ? opportunity.skills
            : [];


    const skillHTML =
        skills
            .slice(0, 4)
            .map(
                skill =>
                    `<span>${escapeHTML(skill)}</span>`
            )
            .join("");


    const passingYear =
        Array.isArray(
            opportunity.passing_year
        )
            ? opportunity.passing_year.join(", ")
            : opportunity.passing_year || "";

    const isExternal = Boolean(opportunity.external);
    const safeSourceUrl = getSafeHttpUrl(opportunity.apply_url);
    const eligibilityText = passingYear || "Batch eligibility not specified";
    const sourceName = opportunity.source || "Original listing";
    const listingPage = document.body.classList.contains("opportunity-page");
    const companyName = opportunity.company || "Company";
    const cardIcon = listingPage
        ? escapeHTML(String(companyName).trim().charAt(0).toUpperCase() || "C")
        : icon;
    const sourceAction = listingPage
        ? safeSourceUrl
            ? `<a href="${escapeHTML(safeSourceUrl)}" target="_blank" rel="noopener noreferrer">View listing</a>`
            : `<span class="apply-unavailable" aria-disabled="true">Source unavailable</span>`
        : isExternal
            ? `<a href="${escapeHTML(safeSourceUrl)}" target="_blank" rel="noopener noreferrer">Source: ${escapeHTML(sourceName)}</a>`
            : safeSourceUrl
                ? `<a href="${escapeHTML(safeSourceUrl)}" target="_blank" rel="noopener noreferrer">View listing</a>`
                : `<span class="apply-unavailable" aria-disabled="true">Details unavailable</span>`;
    const applyAction = safeSourceUrl
        ? `<a href="${escapeHTML(safeSourceUrl)}" target="_blank" rel="noopener noreferrer" class="apply">Apply Now</a>`
        : `<span class="apply-unavailable" aria-disabled="true">Apply link unavailable</span>`;

    card.innerHTML = `

        <div class="dashboard-opportunity-top">

            <div class="dashboard-company-icon">
                ${cardIcon}
            </div>

            <span class="dashboard-opportunity-type">
                ${type}
            </span>

        </div>

        ${listingPage
            ? `<div class="opportunity-card-meta">
                <span class="opportunity-company-badge">${escapeHTML(companyName)}</span>
                <span class="opportunity-batch-badge">${escapeHTML(eligibilityText)}</span>
            </div>`
            : ""
        }

        <h3>
            ${escapeHTML(
                opportunity.role ||
                "Opportunity"
            )}
        </h3>


        <p class="dashboard-company">
            ${escapeHTML(
                opportunity.company ||
                "Company"
            )}
        </p>


        <div class="dashboard-opportunity-info">

            <span>
                📍
                ${escapeHTML(
                    opportunity.location ||
                    "India"
                )}
            </span>

            <span>
                🎓
                ${escapeHTML(
                    eligibilityText
                )}
            </span>

        </div>


        <div class="dashboard-salary">

            💰
            ${escapeHTML(
                opportunity.salary ||
                "Company Standard"
            )}

        </div>


        <div class="dashboard-skill-tags">

            ${skillHTML}

        </div>


        ${renderOpportunityMatch(opportunity, "dashboard-match")}


        <div class="dashboard-card-actions">

            ${sourceAction}

            ${applyAction}

        </div>

    `;


    return card;

}
// ==========================================
// ALL JOBS PAGE
// ==========================================

const allJobsContainer = document.getElementById("allJobsContainer");
const allInternshipsContainer = document.getElementById("allInternshipsContainer");
let allJobs = [];
let allInternships = [];
let allJobsSourceErrors = [];
let allInternshipsSourceErrors = [];
let opportunityFeedRetryAttempts = 0;
let opportunityFeedRetryTimer = null;

if (allJobsContainer) {
    loadAllJobs();
    loadDashboardUser();
}

if (allInternshipsContainer) {
    loadAllInternships();
    loadDashboardUser();
}

if (allJobsContainer || allInternshipsContainer) {
    loadCandidateContext();
}

document.querySelectorAll(".user-opportunity-form").forEach(form => {
    form.addEventListener("submit", async event => {
        event.preventDefault();

        const status = form.querySelector(".user-opportunity-status");
        const loginNotice = form.querySelector(".user-opportunity-login");
        const submitButton = form.querySelector(".user-opportunity-submit");
        const token = localStorage.getItem("access_token");
        if (!token) {
            loginNotice.hidden = false;
            status.textContent = "Log in before sharing a listing.";
            status.className = "user-opportunity-status is-error";
            return;
        }

        const values = new FormData(form);
        const splitList = value => String(value || "")
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);
        const type = form.dataset.opportunityType;
        const payload = {
            type,
            company: values.get("company").trim(),
            role: values.get("role").trim(),
            location: values.get("location").trim(),
            apply_url: values.get("apply_url").trim(),
            description: values.get("description").trim(),
            passing_year: splitList(values.get("passing_year")),
            skills: splitList(values.get("skills"))
        };

        status.textContent = "";
        status.className = "user-opportunity-status";
        loginNotice.hidden = true;
        submitButton.disabled = true;
        submitButton.textContent = "Sharing...";

        try {
            const response = await fetch(`${API_URL}/opportunities/user`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            const data = await readResponse(response);
            if (!response.ok) {
                if (response.status === 401) {
                    loginNotice.hidden = false;
                }
                throw new Error(data.detail || "Could not share this opportunity.");
            }

            status.textContent = `${type === "job" ? "Job" : "Internship"} shared and added to the listings.`;
            status.className = "user-opportunity-status is-success";
            form.reset();
            if (type === "job") {
                await loadAllJobs();
            } else {
                await loadAllInternships();
            }
        } catch (error) {
            console.error("Could not share user opportunity:", error);
            status.textContent = error.message || "Could not share this opportunity. Please try again.";
            status.className = "user-opportunity-status is-error";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = type === "job" ? "Share job" : "Share internship";
        }
    });
});

async function loadAllJobs() {
    try {
        const response = await fetch(`${API_URL}/jobs`);
        const data = await readResponse(response);
        if (!response.ok) {
            throw new Error(data.detail || "Unable to load jobs.");
        }

        allJobs = data.jobs || [];
        allJobsSourceErrors = data.source_errors || [];
        scheduleOpportunityFeedRetry(allJobsSourceErrors);
        filterJobs();
    } catch (error) {
        console.error("Jobs loading error:", error);
        showOpportunityLoadError(allJobsContainer, "jobs", error);
    }
}

async function loadAllInternships() {
    try {
        const response = await fetch(`${API_URL}/internships`);
        const data = await readResponse(response);
        if (!response.ok) {
            throw new Error(data.detail || "Unable to load internships.");
        }

        allInternships = data.internships || [];
        allInternshipsSourceErrors = data.source_errors || [];
        scheduleOpportunityFeedRetry(allInternshipsSourceErrors);
        filterInternships();
    } catch (error) {
        console.error("Internships loading error:", error);
        showOpportunityLoadError(allInternshipsContainer, "internships", error);
    }
}

function showOpportunityLoadError(container, label, error) {
    if (!container) {
        return;
    }

    const message = document.createElement("div");
    message.className = "loading-card";
    message.textContent = `Unable to load ${label}: ${error.message}`;
    container.replaceChildren(message);
}

function updateOpportunityResultText(elementId, count, label, sourceErrors) {
    const resultText = document.getElementById(elementId);
    if (!resultText) {
        return;
    }

    const sourceStatus = sourceErrors.some(error =>
        error.includes("Arbeitnow: Feed is loading.")
    )
        ? " · Loading additional listings..."
        : sourceErrors.length
            ? " · Some sources are unavailable"
            : "";
    resultText.textContent = `${count} ${label}(s) found${sourceStatus}`;
    resultText.title = sourceErrors.join("\n");
}

function scheduleOpportunityFeedRetry(sourceErrors) {
    const feedIsLoading = sourceErrors.some(error =>
        error.includes("Arbeitnow: Feed is loading.")
    );
    if (!feedIsLoading) {
        opportunityFeedRetryAttempts = 0;
        return;
    }

    if (opportunityFeedRetryTimer || opportunityFeedRetryAttempts >= 18) {
        return;
    }

    opportunityFeedRetryAttempts += 1;
    opportunityFeedRetryTimer = window.setTimeout(function () {
        opportunityFeedRetryTimer = null;
        if (allJobsContainer) {
            loadAllJobs();
        }
        if (allInternshipsContainer) {
            loadAllInternships();
        }
    }, 10000);
}

function renderAllJobs(jobs) {
    if (!allJobsContainer) {
        return;
    }
    allJobsContainer.replaceChildren();
    updateOpportunityLiveTicker(jobs, "jobs");
    updateOpportunityResultText("jobsResultText", jobs.length, "job", allJobsSourceErrors);

    if (!jobs.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "loading-card";
        emptyState.textContent = "No jobs found. Try changing your search or filters.";
        allJobsContainer.appendChild(emptyState);
        return;
    }

    sortByCandidateMatch(jobs).forEach(job => {
        allJobsContainer.appendChild(
            createDashboardOpportunityCard({ ...job, opportunityType: "job" })
        );
    });
}

function renderAllInternships(internships) {
    if (!allInternshipsContainer) {
        return;
    }
    allInternshipsContainer.replaceChildren();
    updateOpportunityLiveTicker(internships, "internships");
    updateOpportunityResultText(
        "internshipsResultText",
        internships.length,
        "internship",
        allInternshipsSourceErrors
    );

    if (!internships.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "loading-card";
        emptyState.textContent = "No internships found. Try changing your search or filters.";
        allInternshipsContainer.appendChild(emptyState);
        return;
    }

    sortByCandidateMatch(internships).forEach(internship => {
        allInternshipsContainer.appendChild(
            createDashboardOpportunityCard({ ...internship, opportunityType: "internship" })
        );
    });
}

function updateOpportunityLiveTicker(opportunities, label) {
    const ticker = document.getElementById("opportunityLiveText");
    if (!ticker) {
        return;
    }

    if (!opportunities.length) {
        ticker.textContent = `No matching ${label} right now. Try another search or filter.`;
        return;
    }

    const highlights = opportunities.slice(0, 4).map(opportunity => {
        const company = opportunity.company || "Company";
        const role = opportunity.role || "New opportunity";
        return `${company} (${role})`;
    });
    ticker.textContent =
        `${opportunities.length} ${label} available · ${highlights.join("  •  ")}`;
}

function setOpportunitySearch(type, query) {
    const isInternship = type === "internship";
    const search = document.getElementById(
        isInternship ? "internshipSearch" : "jobSearch"
    );
    if (!search) {
        return;
    }

    search.value = query;
    if (isInternship) {
        filterInternships();
    } else {
        filterJobs();
    }
}

function matchesPassoutYear(opportunity, selectedYear) {
    if (!selectedYear) {
        return true;
    }

    const years = Array.isArray(opportunity.passing_year)
        ? opportunity.passing_year.map(String)
        : opportunity.passing_year
            ? [String(opportunity.passing_year)]
            : [];
    const listedYears = years.filter(year => /^20\d{2}$/.test(year));
    return !listedYears.length || listedYears.includes(selectedYear);
}

function getOpportunitySearchText(opportunity) {
    return [
        opportunity.role,
        opportunity.company,
        opportunity.location,
        Array.isArray(opportunity.skills)
            ? opportunity.skills.join(" ")
            : opportunity.skills
    ].filter(Boolean).join(" ").toLowerCase();
}

function filterJobs() {
    const search = (document.getElementById("jobSearch")?.value || "").trim().toLowerCase();
    const location = (document.getElementById("jobLocation")?.value || "").trim().toLowerCase();
    const year = document.getElementById("jobPassoutYear")?.value || "";
    const filteredJobs = allJobs.filter(job =>
        (!search || getOpportunitySearchText(job).includes(search)) &&
        (!location || String(job.location || "").toLowerCase().includes(location)) &&
        matchesPassoutYear(job, year)
    );
    renderAllJobs(filteredJobs);
}

function filterInternships() {
    const search = (document.getElementById("internshipSearch")?.value || "").trim().toLowerCase();
    const location = (document.getElementById("internshipLocation")?.value || "").trim().toLowerCase();
    const year = document.getElementById("internshipPassoutYear")?.value || "";
    const filteredInternships = allInternships.filter(internship =>
        (!search || getOpportunitySearchText(internship).includes(search)) &&
        (!location || String(internship.location || "").toLowerCase().includes(location)) &&
        matchesPassoutYear(internship, year)
    );
    renderAllInternships(filteredInternships);
}

const externalPlatformSearchUrls = {
    linkedin: {
        job: "https://www.linkedin.com/jobs/search/?keywords={query}&location={location}",
        internship: "https://www.linkedin.com/jobs/search/?keywords={query}%20internship&location={location}"
    },
    naukri: {
        job: "https://www.naukri.com/{query}-jobs-in-{location}",
        internship: "https://www.naukri.com/{query}-internship-jobs-in-{location}"
    },
    internshala: {
        job: "https://internshala.com/jobs/keywords-{query}/",
        internship: "https://internshala.com/internships/keywords-{query}/"
    },
    indeed: {
        job: "https://in.indeed.com/jobs?q={query}&l={location}",
        internship: "https://in.indeed.com/jobs?q={query}%20internship&l={location}"
    }
};

function getExternalSearchTerms(type) {
    const queryId = type === "internship" ? "externalInternshipQuery" : "externalJobQuery";
    const locationId = type === "internship"
        ? "externalInternshipLocation"
        : "externalJobLocation";
    return {
        query: document.getElementById(queryId)?.value.trim() || type,
        location: document.getElementById(locationId)?.value.trim() || "india"
    };
}

function openPlatformSearch(platform, type, terms = getExternalSearchTerms(type)) {
    const platformUrls = externalPlatformSearchUrls[platform];
    if (!platformUrls) {
        return;
    }

    const query = encodeURIComponent(terms.query).replace(/%20/g, "-");
    const location = encodeURIComponent(terms.location).replace(/%20/g, "-");
    const template = platformUrls[type] || platformUrls.job;
    window.open(
        template.replace("{query}", query).replace("{location}", location),
        "_blank",
        "noopener,noreferrer"
    );
}

function searchExternalOpportunities(type) {
    const terms = getExternalSearchTerms(type);
    ["linkedin", "naukri", "internshala", "indeed"]
        .forEach(platform => openPlatformSearch(platform, type, terms));
}
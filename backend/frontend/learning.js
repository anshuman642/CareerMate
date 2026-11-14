const learningTracks = [
    {
        id: "html",
        title: "HTML Foundations",
        category: "frontend",
        categoryName: "Frontend",
        icon: "🌐",
        level: "Beginner",
        description: "Build accessible, well-structured web pages and understand how browsers read HTML.",
        documentation: "https://developer.mozilla.org/en-US/docs/Learn/HTML",
        videoQuery: "HTML full course beginner",
        hindiQuery: "HTML full course Hindi beginner",
        lessons: [
            ["Document structure", "Practice: create a semantic page using header, main, section, article, and footer."],
            ["Text, links, lists, and images", "Practice: make a profile page with working links and useful image alt text."],
            ["Forms and validation", "Practice: build a registration form with labels, required fields, and suitable input types."],
            ["Semantic HTML and accessibility", "Practice: use headings in order and make every form control keyboard-accessible."],
            ["Tables, metadata, and SEO basics", "Practice: add a page title, description, and a table with proper header cells."]
        ]
    },
    {
        id: "css",
        title: "CSS & Responsive Design",
        category: "frontend",
        categoryName: "Frontend",
        icon: "🎨",
        level: "Beginner",
        description: "Style pages confidently with layouts, responsive rules, reusable patterns, and accessible states.",
        documentation: "https://developer.mozilla.org/en-US/docs/Learn/CSS",
        videoQuery: "CSS full course flexbox grid responsive design",
        hindiQuery: "CSS full course Hindi flexbox grid responsive design",
        lessons: [
            ["Selectors, cascade, and box model", "Practice: style a card and explain specificity, margin, padding, and border."],
            ["Typography, colors, and units", "Practice: create a consistent type scale using rem and accessible color contrast."],
            ["Flexbox", "Practice: build a responsive navigation bar and align a card layout."],
            ["CSS Grid", "Practice: create a two-column dashboard that collapses on mobile."],
            ["Responsive design and media queries", "Practice: test a page at mobile, tablet, and desktop widths."],
            ["Transitions, focus, and maintainable CSS", "Practice: add keyboard-visible focus styles and a reduced-motion-friendly interaction."]
        ]
    },
    {
        id: "javascript",
        title: "JavaScript",
        category: "frontend",
        categoryName: "Frontend",
        icon: "🟨",
        level: "Beginner → Intermediate",
        description: "Go from language fundamentals to browser events, asynchronous code, and API-powered interfaces.",
        documentation: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
        videoQuery: "JavaScript full course beginner DOM async",
        hindiQuery: "JavaScript full course Hindi beginner DOM async",
        lessons: [
            ["Variables, types, operators, and conditionals", "Practice: validate inputs and format values without changing the original data."],
            ["Functions, scope, arrays, and objects", "Practice: transform an array of objects using map, filter, and reduce."],
            ["DOM selection and events", "Practice: build a searchable list with a button and keyboard-friendly controls."],
            ["Promises, async/await, and fetch", "Practice: call a public API, show loading state, and handle HTTP/network errors."],
            ["Modules, errors, and browser storage", "Practice: split code into modules and persist a small user preference."],
            ["Closures, event loop, and interview questions", "Practice: explain closure and predict the order of synchronous and async logs."]
        ]
    },
    {
        id: "react",
        title: "React",
        category: "frontend",
        categoryName: "Frontend",
        icon: "⚛️",
        level: "Intermediate",
        description: "Build component-based interfaces with state, effects, forms, routing concepts, and API data.",
        documentation: "https://react.dev/learn",
        videoQuery: "React official course components hooks projects",
        hindiQuery: "React course Hindi hooks projects",
        lessons: [
            ["Components, JSX, and props", "Practice: split a page into reusable header, card, and button components."],
            ["State and event handling", "Practice: build a counter and a filterable list using controlled state."],
            ["Lists, keys, and conditional rendering", "Practice: render loading, error, empty, and success states."],
            ["Forms and lifting state", "Practice: create a validated form with parent-managed data."],
            ["Effects and API requests", "Practice: fetch data and handle loading, cancellation, and errors."],
            ["Custom hooks, context, and performance basics", "Practice: extract repeated stateful logic into a custom hook."]
        ]
    },
    {
        id: "python",
        title: "Python",
        category: "programming",
        categoryName: "Programming",
        icon: "🐍",
        level: "Beginner → Intermediate",
        description: "Learn Python fundamentals, clean functions, data structures, files, exceptions, and interview patterns.",
        documentation: "https://docs.python.org/3/tutorial/",
        videoQuery: "Python full course beginner projects",
        hindiQuery: "Python full course Hindi beginner projects",
        lessons: [
            ["Variables, types, strings, and input", "Practice: write a unit converter with input validation."],
            ["Conditions, loops, and comprehensions", "Practice: count word frequencies in a paragraph."],
            ["Lists, dictionaries, sets, and tuples", "Practice: remove duplicates while preserving order and explain the trade-off."],
            ["Functions, modules, and packages", "Practice: split a small program into reusable functions and modules."],
            ["Files, exceptions, and testing basics", "Practice: parse a text file and report invalid rows without crashing."],
            ["Classes, iterators, and common interview problems", "Practice: implement a stack and solve a hash-map-based lookup problem."]
        ]
    },
    {
        id: "java",
        title: "Java",
        category: "programming",
        categoryName: "Programming",
        icon: "☕",
        level: "Beginner → Intermediate",
        description: "Prepare for Java roles with OOP, collections, exceptions, generics, and practical problem solving.",
        documentation: "https://dev.java/learn/",
        videoQuery: "Java full course OOP collections interview",
        hindiQuery: "Java full course Hindi OOP collections interview",
        lessons: [
            ["Syntax, primitive types, strings, and control flow", "Practice: build a menu-driven program and validate user input."],
            ["Classes, objects, constructors, and encapsulation", "Practice: model a bank account with safe state changes."],
            ["Inheritance, interfaces, and polymorphism", "Practice: compare an interface-based design with an inheritance-based one."],
            ["Collections and generics", "Practice: group and sort objects with List, Set, and Map."],
            ["Exceptions, packages, and testing concepts", "Practice: create a meaningful custom exception and handle it at the right boundary."],
            ["OOP, collections, and Java interview questions", "Practice: explain equals/hashCode and when to choose each collection."]
        ]
    },
    {
        id: "c",
        title: "C Programming",
        category: "programming",
        categoryName: "Programming",
        icon: "🔹",
        level: "Beginner",
        description: "Understand the foundations behind memory, pointers, arrays, functions, and compiled programs.",
        documentation: "https://en.cppreference.com/w/c",
        videoQuery: "C programming full course pointers memory",
        hindiQuery: "C programming full course Hindi pointers memory",
        lessons: [
            ["Compilation, variables, types, and operators", "Practice: compile a small program and identify each build/run step."],
            ["Conditions, loops, and functions", "Practice: write a function that checks whether a number is prime."],
            ["Arrays, strings, and standard library", "Practice: find the most frequent character in a string."],
            ["Pointers and pointer arithmetic", "Practice: trace pointer values and explain the difference between a value and an address."],
            ["Structs, dynamic memory, and cleanup", "Practice: allocate an array dynamically and release it safely."],
            ["C interview fundamentals", "Practice: explain stack vs heap, buffer bounds, and common undefined behavior."]
        ]
    },
    {
        id: "cpp",
        title: "C++",
        category: "programming",
        categoryName: "Programming",
        icon: "🔷",
        level: "Beginner → Intermediate",
        description: "Learn modern C++ fundamentals and use the standard library for data structures and coding interviews.",
        documentation: "https://www.learncpp.com/",
        videoQuery: "C++ full course modern C++ STL",
        hindiQuery: "C++ full course Hindi STL OOP",
        lessons: [
            ["Types, references, functions, and namespaces", "Practice: write functions using const references where appropriate."],
            ["Classes, constructors, and RAII", "Practice: design a resource-owning class with safe cleanup."],
            ["Pointers, references, and smart pointers", "Practice: compare unique_ptr and shared_ptr use cases."],
            ["STL containers: vector, map, set, and unordered_map", "Practice: solve a frequency-count problem using an STL container."],
            ["Algorithms, iterators, and lambdas", "Practice: sort records with a custom comparator."],
            ["Complexity and C++ interview practice", "Practice: explain time/space complexity and choose the right container."]
        ]
    },
    {
        id: "node",
        title: "Node.js & Express",
        category: "backend",
        categoryName: "Backend",
        icon: "🟢",
        level: "Intermediate",
        description: "Create server-side JavaScript APIs with routing, middleware, validation, and reliable error handling.",
        documentation: "https://nodejs.org/en/learn",
        videoQuery: "Node.js Express REST API full course",
        hindiQuery: "Node.js Express REST API course Hindi",
        lessons: [
            ["Node runtime, npm, and modules", "Practice: create a small CLI script and manage dependencies with npm."],
            ["HTTP, routing, and REST conventions", "Practice: design CRUD endpoints for a simple resource."],
            ["Express middleware and request validation", "Practice: validate request bodies and return consistent status codes."],
            ["Async errors and centralized error handling", "Practice: handle a rejected database request without hiding the failure."],
            ["Authentication concepts and secure configuration", "Practice: explain password hashing, tokens, and why secrets belong in environment variables."],
            ["API testing and deployment readiness", "Practice: test success and failure cases for each endpoint."]
        ]
    },
    {
        id: "sql",
        title: "SQL & Relational Databases",
        category: "data",
        categoryName: "Database",
        icon: "🗃️",
        level: "Beginner → Intermediate",
        description: "Learn to query and design relational data, from SELECT basics to joins, indexes, and transactions.",
        documentation: "https://www.postgresql.org/docs/current/tutorial.html",
        videoQuery: "SQL full course joins group by window functions",
        hindiQuery: "SQL full course Hindi joins database interview",
        lessons: [
            ["Tables, keys, and SELECT filtering", "Practice: query a sample student table with WHERE, ORDER BY, and LIMIT."],
            ["INSERT, UPDATE, DELETE, and constraints", "Practice: add primary/foreign keys and explain why constraints matter."],
            ["JOINs and relationship modeling", "Practice: combine students, courses, and enrollments using INNER and LEFT JOIN."],
            ["GROUP BY, aggregate functions, and HAVING", "Practice: find counts and averages by category; explain WHERE vs HAVING."],
            ["Subqueries, CTEs, and window functions", "Practice: rank rows within each group using ROW_NUMBER or RANK."],
            ["Indexes, transactions, and SQL interview questions", "Practice: explain ACID, index trade-offs, and a slow-query investigation."]
        ]
    },
    {
        id: "database",
        title: "Database Design & MongoDB",
        category: "data",
        categoryName: "Database",
        icon: "🧩",
        level: "Beginner → Intermediate",
        description: "Understand schema design, normalization, relational vs document databases, and practical data modeling.",
        documentation: "https://www.mongodb.com/docs/manual/",
        videoQuery: "database design normalization MongoDB SQL vs NoSQL",
        hindiQuery: "database design normalization SQL MongoDB Hindi",
        lessons: [
            ["Entities, relations, and ER diagrams", "Practice: model users, projects, and skills before writing any database code."],
            ["Normalization and functional dependencies", "Practice: normalize a repeating spreadsheet into related tables."],
            ["Relational vs document database trade-offs", "Practice: choose a data model for a profile and explain the access patterns."],
            ["MongoDB documents, collections, and CRUD", "Practice: insert, query, update, and safely delete sample documents."],
            ["Indexes, aggregation, and schema validation", "Practice: add an index for a common query and compare its purpose."],
            ["Database interview questions", "Practice: explain consistency, transactions, joins, and when denormalization can help."]
        ]
    },
    {
        id: "dsa",
        title: "DSA & Problem Solving",
        category: "interview",
        categoryName: "Interview prep",
        icon: "🧠",
        level: "All levels",
        description: "Build a repeatable approach to coding rounds: recognize patterns, explain trade-offs, and test edge cases.",
        documentation: "https://www.geeksforgeeks.org/learn-data-structures-and-algorithms-dsa-tutorial/",
        videoQuery: "data structures algorithms interview patterns full course",
        hindiQuery: "DSA interview preparation Hindi arrays trees graphs",
        lessons: [
            ["Big-O time and space complexity", "Practice: compare linear search, binary search, and nested-loop solutions."],
            ["Arrays, strings, and two pointers", "Practice: solve a pair-sum and a string palindrome problem."],
            ["Hash maps, sets, and sliding window", "Practice: solve first-duplicate and longest-unique-substring problems."],
            ["Stacks, queues, linked lists, and recursion", "Practice: validate parentheses and reverse a linked list on paper."],
            ["Trees, binary search, heaps, and graphs", "Practice: traverse a tree and explain BFS vs DFS."],
            ["Dynamic programming and mock coding rounds", "Practice: solve one easy and one medium problem while narrating your reasoning."]
        ]
    },
    {
        id: "interview",
        title: "Technical & HR Interview Prep",
        category: "interview",
        categoryName: "Interview prep",
        icon: "🎤",
        level: "All levels",
        description: "Prepare clear, honest answers for introductions, projects, core CS, behavioral rounds, and questions to ask.",
        documentation: "https://www.geeksforgeeks.org/technical-interview-questions/",
        videoQuery: "software developer mock interview project explanation HR interview",
        hindiQuery: "software developer mock interview Hindi HR technical",
        lessons: [
            ["Tell me about yourself: a concise introduction", "Practice: record a 60-second answer covering education, strengths, project, and goal."],
            ["Project walkthrough and follow-up questions", "Practice: explain problem, architecture, your contribution, challenges, and next steps."],
            ["OOP, DBMS, operating systems, and networking", "Practice: answer one concept question aloud, then give a concrete example."],
            ["Behavioral answers with the STAR method", "Practice: prepare examples for teamwork, conflict, failure, and learning."],
            ["Resume discussion and truthful skill claims", "Practice: explain every project and skill on your resume with evidence."],
            ["Mock interview, feedback, and questions for employers", "Practice: complete a timed mock and ask two thoughtful role/team questions."]
        ]
    }
];

const learningStoragePrefix = "careermate_learning_progress";
let completedLearningItems = readLearningProgress();
let activeLearningFilter = "all";

function getLearningUserKey() {
    try {
        const user = JSON.parse(localStorage.getItem("user") || "null");
        return user?.id || user?.email || "guest";
    } catch (error) {
        console.error("Could not read the current user for learning progress:", error);
        return "guest";
    }
}

function getLearningStorageKey() {
    return `${learningStoragePrefix}:${getLearningUserKey()}`;
}

function readLearningProgress() {
    try {
        const stored = JSON.parse(localStorage.getItem(getLearningStorageKey()) || "[]");
        return new Set(Array.isArray(stored) ? stored.filter(value => typeof value === "string") : []);
    } catch (error) {
        console.error("Could not read saved learning progress:", error);
        return new Set();
    }
}

function saveLearningProgress() {
    try {
        localStorage.setItem(getLearningStorageKey(), JSON.stringify([...completedLearningItems]));
        setLearningStatus("Progress saved in this browser for your account.");
        return true;
    } catch (error) {
        console.error("Could not save learning progress:", error);
        setLearningStatus("Progress could not be saved. Check your browser storage settings.");
        return false;
    }
}

function setLearningStatus(message) {
    const status = document.getElementById("learningProgressStatus");
    if (status) {
        status.textContent = message;
    }
}

function getYouTubeSearchUrl(query) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function renderLearningTracks() {
    const container = document.getElementById("learningTracks");
    const search = document.getElementById("learningSearch").value.trim().toLowerCase();
    const tracks = learningTracks.filter(track => {
        const matchesFilter = activeLearningFilter === "all" ||
            track.category === activeLearningFilter;
        const searchText = [
            track.title,
            track.description,
            track.categoryName,
            ...track.lessons.flat()
        ].join(" ").toLowerCase();
        return matchesFilter && (!search || searchText.includes(search));
    });

    container.replaceChildren();
    if (!tracks.length) {
        const empty = document.createElement("p");
        empty.className = "learning-empty";
        empty.textContent = "No learning paths match your search. Try another topic.";
        container.appendChild(empty);
        return;
    }

    tracks.forEach(track => {
        const card = document.createElement("article");
        card.className = "learning-track-card";
        card.dataset.trackId = track.id;
        const finishedCount = track.lessons.filter((_, index) =>
            completedLearningItems.has(`${track.id}:${index}`)
        ).length;
        const progressPercent = Math.round(finishedCount / track.lessons.length * 100);
        const lessons = track.lessons.map(([title, practice], index) => {
            const itemId = `${track.id}:${index}`;
            const checked = completedLearningItems.has(itemId);
            return `
                <label class="learning-lesson${checked ? " is-complete" : ""}">
                    <input type="checkbox" data-learning-item="${itemId}"${checked ? " checked" : ""}>
                    <span class="learning-lesson-check" aria-hidden="true"></span>
                    <span class="learning-lesson-copy">
                        <strong>${title}</strong>
                        <small>${practice}</small>
                    </span>
                </label>`;
        }).join("");

        card.innerHTML = `
            <div class="learning-track-heading">
                <span class="learning-track-icon" aria-hidden="true">${track.icon}</span>
                <div class="learning-track-title">
                    <span class="learning-category">${track.categoryName}</span>
                    <h2>${track.title}</h2>
                </div>
                <span class="learning-level">${track.level}</span>
            </div>
            <p class="learning-track-description">${track.description}</p>
            <div class="learning-course-progress">
                <span>${finishedCount} / ${track.lessons.length} topics</span>
                <span>${progressPercent}%</span>
                <span class="learning-course-progress-track"><span style="width:${progressPercent}%"></span></span>
            </div>
            <details class="learning-syllabus">
                <summary>View study plan <span aria-hidden="true">⌄</span></summary>
                <div class="learning-lesson-list">${lessons}</div>
            </details>
            <div class="learning-resource-links">
                <a href="${track.documentation}" target="_blank" rel="noopener noreferrer">Official docs <span aria-hidden="true">↗</span></a>
                <a href="${getYouTubeSearchUrl(track.videoQuery)}" target="_blank" rel="noopener noreferrer">YouTube course <span aria-hidden="true">↗</span></a>
                <a href="${getYouTubeSearchUrl(track.hindiQuery)}" target="_blank" rel="noopener noreferrer">YouTube Hindi <span aria-hidden="true">↗</span></a>
            </div>`;
        container.appendChild(card);
    });
}

function updateLearningProgress() {
    const total = learningTracks.reduce((sum, track) => sum + track.lessons.length, 0);
    const completed = learningTracks.reduce((sum, track) =>
        sum + track.lessons.filter((_, index) =>
            completedLearningItems.has(`${track.id}:${index}`)
        ).length, 0);
    const percent = total ? Math.round(completed / total * 100) : 0;
    const progressText = document.getElementById("learningProgressText");
    const progressBar = document.getElementById("learningProgressBar");

    progressText.textContent = `${completed} of ${total} topics completed`;
    progressBar.setAttribute("aria-valuenow", String(percent));
    document.getElementById("learningProgressFill").style.width = `${percent}%`;
}

document.getElementById("learningTracks").addEventListener("change", event => {
    const checkbox = event.target.closest("[data-learning-item]");
    if (!checkbox) {
        return;
    }

    if (checkbox.checked) {
        completedLearningItems.add(checkbox.dataset.learningItem);
    } else {
        completedLearningItems.delete(checkbox.dataset.learningItem);
    }

    saveLearningProgress();
    updateLearningProgress();

    const trackId = checkbox.dataset.learningItem.split(":")[0];
    const track = learningTracks.find(item => item.id === trackId);
    const card = checkbox.closest(".learning-track-card");
    const lesson = checkbox.closest(".learning-lesson");
    if (lesson) {
        lesson.classList.toggle("is-complete", checkbox.checked);
    }
    if (track && card) {
        const finishedCount = track.lessons.filter((_, index) =>
            completedLearningItems.has(`${track.id}:${index}`)
        ).length;
        const percentage = Math.round(finishedCount / track.lessons.length * 100);
        const labels = card.querySelectorAll(".learning-course-progress > span");
        labels[0].textContent = `${finishedCount} / ${track.lessons.length} topics`;
        labels[1].textContent = `${percentage}%`;
        card.querySelector(".learning-course-progress-track > span").style.width =
            `${percentage}%`;
    }
});

document.getElementById("learningSearch").addEventListener("input", renderLearningTracks);

document.querySelectorAll(".learning-filter").forEach(button => {
    button.addEventListener("click", () => {
        activeLearningFilter = button.dataset.filter;
        document.querySelectorAll(".learning-filter").forEach(filterButton => {
            const selected = filterButton === button;
            filterButton.classList.toggle("active", selected);
            filterButton.setAttribute("aria-pressed", String(selected));
        });
        renderLearningTracks();
    });
});

document.getElementById("resetLearningProgress").addEventListener("click", () => {
    if (!completedLearningItems.size) {
        setLearningStatus("There is no saved progress to reset.");
        return;
    }
    if (!window.confirm("Reset all learning progress saved for this account in this browser?")) {
        return;
    }

    completedLearningItems.clear();
    if (saveLearningProgress()) {
        setLearningStatus("Learning progress reset.");
    }
    updateLearningProgress();
    renderLearningTracks();
});

updateLearningProgress();
renderLearningTracks();

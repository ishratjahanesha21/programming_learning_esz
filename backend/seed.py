"""Seed the database with courses, chapters, lessons, and quizzes."""
from sqlalchemy.orm import Session
from models import Course, Chapter, Lesson, Quiz, QuizQuestion, User
from auth import hash_password


def seed_database(db: Session):
    # Check if already seeded
    if db.query(Course).first():
        return

    # ── Demo user ──
    demo = User(
        name="Demo User",
        email="demo@esz.dev",
        password_hash=hash_password("password123"),
        role="user",
    )
    db.add(demo)

    # ── Courses ──
    courses_data = [
        {
            "slug": "python-fundamentals",
            "title": "Python Fundamentals",
            "description": "Variables, loops, functions, OOP — from scratch, gently.",
            "language": "Python",
            "devicon": "python",
            "level": "Beginner",
            "banner_from": "#dbeafe",
            "banner_to": "#bfdbfe",
            "tag_color": "#1d4ed8",
            "tag_bg": "#dbeafe",
            "badge": "HOT",
            "badge_bg": "#F472B6",
            "badge_color": "#fff",
            "total_hours": 8,
            "rating": 4.9,
            "instructor": "Sarah Chen",
            "chapters": [
                {
                    "title": "Getting Started",
                    "lessons": [
                        {
                            "title": "What is Python?",
                            "content": "Python is a high-level, interpreted programming language known for its simplicity and readability.\n\nCreated by Guido van Rossum and first released in 1991, Python has become one of the most popular programming languages in the world.\n\nPython emphasizes code readability with its use of significant indentation and clean syntax, making it an excellent choice for beginners.",
                            "code_example": 'print("Hello, World!")\n\n# Python is known for its clean, readable syntax\nname = "Esz"\nprint(f"Welcome to {name}!")',
                            "code_language": "python",
                            "duration_mins": 5,
                            "is_free_preview": True,
                        },
                        {
                            "title": "Installing Python & VS Code",
                            "content": "Let's set up your development environment.\n\nStep 1: Download Python from python.org\nStep 2: Install VS Code (a free code editor)\nStep 3: Install the Python extension for VS Code\nStep 4: Open a terminal and verify: python --version\n\nYou're ready to write your first program!",
                            "code_example": "# Verify your installation\n# Open terminal and run:\npython --version\n# Should print: Python 3.x.x",
                            "code_language": "python",
                            "duration_mins": 8,
                            "is_free_preview": False,
                        },
                        {
                            "title": "Variables & Data Types",
                            "content": "Variables store data that your program can use later.\n\nIn Python, you don't need to declare a type — Python figures it out automatically.\n\nCommon types: str (text), int (whole numbers), float (decimals), bool (True/False).",
                            "code_example": '# Strings\nname = "Ishrat"\n\n# Integers\nage = 25\n\n# Floats\ngpa = 3.85\n\n# Booleans\nis_student = True\n\nprint(type(name))   # <class \'str\'>\nprint(type(age))    # <class \'int\'>\nprint(type(gpa))    # <class \'float\'>',
                            "code_language": "python",
                            "duration_mins": 12,
                            "is_free_preview": False,
                        },
                        {
                            "title": "If, Else & Elif",
                            "content": "Conditional statements let your program make decisions.\n\nUse 'if' to check a condition, 'elif' for alternatives, and 'else' for the default case.",
                            "code_example": 'score = 85\n\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelif score >= 70:\n    grade = "C"\nelse:\n    grade = "F"\n\nprint(f"Grade: {grade}")  # Grade: B',
                            "code_language": "python",
                            "duration_mins": 10,
                            "is_free_preview": False,
                        },
                    ],
                },
                {
                    "title": "Functions & Loops",
                    "lessons": [
                        {
                            "title": "Defining Functions",
                            "content": "Functions are reusable blocks of code that perform a specific task.\n\nDefine a function with 'def', give it a name, and call it whenever you need it.",
                            "code_example": 'def greet(name):\n    return f"Hello, {name}!"\n\ndef add(a, b):\n    return a + b\n\nprint(greet("World"))  # Hello, World!\nprint(add(3, 5))       # 8',
                            "code_language": "python",
                            "duration_mins": 10,
                            "is_free_preview": False,
                        },
                        {
                            "title": "For & While Loops",
                            "content": "Loops let you repeat code multiple times.\n\n'for' loops iterate over sequences. 'while' loops repeat until a condition is false.",
                            "code_example": '# For loop\nfor i in range(5):\n    print(i)  # 0, 1, 2, 3, 4\n\n# While loop\ncount = 0\nwhile count < 3:\n    print(f"Count: {count}")\n    count += 1',
                            "code_language": "python",
                            "duration_mins": 10,
                            "is_free_preview": False,
                        },
                    ],
                },
                {
                    "title": "Data Structures",
                    "lessons": [
                        {
                            "title": "Lists & Dictionaries",
                            "content": "Lists store ordered collections. Dictionaries store key-value pairs.\n\nBoth are mutable — you can change them after creation.",
                            "code_example": '# Lists\nfruits = ["apple", "banana", "cherry"]\nfruits.append("date")\nprint(fruits[0])  # apple\n\n# Dictionaries\nstudent = {\n    "name": "Ishrat",\n    "grade": 85,\n    "city": "Dhaka"\n}\nprint(student["name"])  # Ishrat',
                            "code_language": "python",
                            "duration_mins": 12,
                            "is_free_preview": False,
                        },
                    ],
                },
            ],
        },
        {
            "slug": "javascript-essentials",
            "title": "JavaScript Essentials",
            "description": "DOM, ES6+, async/await — build real interactive things.",
            "language": "JavaScript",
            "devicon": "javascript",
            "level": "Beginner",
            "banner_from": "#fce7f3",
            "banner_to": "#fbcfe8",
            "tag_color": "#be185d",
            "tag_bg": "#fce7f3",
            "badge": "HOT",
            "badge_bg": "#F472B6",
            "badge_color": "#fff",
            "total_hours": 11,
            "rating": 4.8,
            "instructor": "Marcus Webb",
            "chapters": [
                {
                    "title": "JavaScript Basics",
                    "lessons": [
                        {
                            "title": "Introduction to JavaScript",
                            "content": "JavaScript is the language of the web. Every interactive website uses it.\n\nModern JavaScript (ES6+) is clean, powerful, and runs everywhere — browsers, servers, and even robots.",
                            "code_example": '// Your first JavaScript\nconsole.log("Hello, World!");\n\n// Variables\nlet name = "Esz";\nconst year = 2025;\nconsole.log(`${name} — since ${year}`);',
                            "code_language": "javascript",
                            "duration_mins": 5,
                            "is_free_preview": True,
                        },
                        {
                            "title": "Variables & Types",
                            "content": "JavaScript has three ways to declare variables: let, const, and var.\n\nAlways prefer 'const' by default, use 'let' when you need to reassign. Avoid 'var'.",
                            "code_example": 'const PI = 3.14159;\nlet count = 0;\ncount = 1; // OK — let is reassignable\n\n// Data types\nconst text = "hello";     // string\nconst num = 42;           // number\nconst flag = true;        // boolean\nconst nothing = null;     // null\nconst undef = undefined;  // undefined',
                            "code_language": "javascript",
                            "duration_mins": 10,
                            "is_free_preview": False,
                        },
                        {
                            "title": "Functions & Arrow Functions",
                            "content": "Functions in JavaScript can be declared in multiple ways.\n\nArrow functions (ES6) provide a shorter syntax and are the modern standard.",
                            "code_example": '// Traditional function\nfunction add(a, b) {\n  return a + b;\n}\n\n// Arrow function\nconst multiply = (a, b) => a * b;\n\n// Arrow with block body\nconst greet = (name) => {\n  return `Hello, ${name}!`;\n};\n\nconsole.log(add(2, 3));       // 5\nconsole.log(multiply(4, 5));  // 20',
                            "code_language": "javascript",
                            "duration_mins": 12,
                            "is_free_preview": False,
                        },
                    ],
                },
                {
                    "title": "DOM & Events",
                    "lessons": [
                        {
                            "title": "DOM Manipulation",
                            "content": "The DOM (Document Object Model) is how JavaScript interacts with HTML.\n\nYou can select, create, modify, and delete HTML elements.",
                            "code_example": '// Select elements\nconst title = document.querySelector("h1");\nconst items = document.querySelectorAll(".item");\n\n// Modify content\ntitle.textContent = "New Title";\ntitle.style.color = "blue";\n\n// Create elements\nconst div = document.createElement("div");\ndiv.textContent = "I was created by JS!";\ndocument.body.appendChild(div);',
                            "code_language": "javascript",
                            "duration_mins": 15,
                            "is_free_preview": False,
                        },
                    ],
                },
            ],
        },
        {
            "slug": "dsa-masterclass",
            "title": "Data Structures & Algorithms",
            "description": "Trees, graphs, DP — ace any interview, calmly.",
            "language": "DSA",
            "devicon": "python",
            "level": "Intermediate",
            "banner_from": "#d1fae5",
            "banner_to": "#a7f3d0",
            "tag_color": "#065f46",
            "tag_bg": "#d1fae5",
            "badge": "PRO",
            "badge_bg": "#8B5CF6",
            "badge_color": "#fff",
            "total_hours": 15,
            "rating": 4.9,
            "instructor": "Priya Sharma",
            "chapters": [
                {
                    "title": "Arrays & Strings",
                    "lessons": [
                        {
                            "title": "Array Basics",
                            "content": "Arrays are the most fundamental data structure. They store elements in contiguous memory.\n\nUnderstanding array operations (access, search, insert, delete) and their time complexity is essential.",
                            "code_example": '# Python arrays (lists)\narr = [1, 2, 3, 4, 5]\n\n# Access: O(1)\nprint(arr[0])  # 1\n\n# Search: O(n)\nprint(3 in arr)  # True\n\n# Insert at end: O(1)\narr.append(6)\n\n# Insert at index: O(n)\narr.insert(0, 0)\n\nprint(arr)  # [0, 1, 2, 3, 4, 5, 6]',
                            "code_language": "python",
                            "duration_mins": 10,
                            "is_free_preview": True,
                        },
                        {
                            "title": "Two Pointer Technique",
                            "content": "The two-pointer technique uses two indices to traverse a data structure.\n\nIt's useful for problems involving sorted arrays or finding pairs.",
                            "code_example": '# Find two numbers that sum to target\ndef two_sum(arr, target):\n    left, right = 0, len(arr) - 1\n    while left < right:\n        current = arr[left] + arr[right]\n        if current == target:\n            return [left, right]\n        elif current < target:\n            left += 1\n        else:\n            right -= 1\n    return []\n\narr = [1, 2, 3, 4, 6]\nprint(two_sum(arr, 6))  # [1, 3] → arr[1]+arr[3] = 2+4 = 6',
                            "code_language": "python",
                            "duration_mins": 15,
                            "is_free_preview": False,
                        },
                    ],
                },
                {
                    "title": "Trees",
                    "lessons": [
                        {
                            "title": "Binary Trees & Traversals",
                            "content": "A binary tree is a tree where each node has at most two children.\n\nCommon traversals: inorder (left, root, right), preorder (root, left, right), postorder (left, right, root).",
                            "code_example": 'class TreeNode:\n    def __init__(self, val=0):\n        self.val = val\n        self.left = None\n        self.right = None\n\ndef inorder(node):\n    if not node:\n        return []\n    return inorder(node.left) + [node.val] + inorder(node.right)\n\n# Build:    1\n#         /   \\\n#        2     3\nroot = TreeNode(1)\nroot.left = TreeNode(2)\nroot.right = TreeNode(3)\n\nprint(inorder(root))  # [2, 1, 3]',
                            "code_language": "python",
                            "duration_mins": 20,
                            "is_free_preview": False,
                        },
                    ],
                },
            ],
        },
        {
            "slug": "c-programming",
            "title": "C Programming",
            "description": "Pointers, memory, systems — demystified step by step.",
            "language": "C",
            "devicon": "c",
            "level": "Beginner",
            "banner_from": "#ede9fe",
            "banner_to": "#ddd6fe",
            "tag_color": "#6d28d9",
            "tag_bg": "#ede9fe",
            "badge": "FREE",
            "badge_bg": "#FBBF24",
            "badge_color": "#1E293B",
            "total_hours": 10,
            "rating": 4.7,
            "instructor": "Leo Müller",
            "chapters": [
                {
                    "title": "C Basics",
                    "lessons": [
                        {
                            "title": "Hello World in C",
                            "content": "C is the foundation of modern programming. Many languages (Python, Java, JavaScript) were written in C.\n\nUnderstanding C gives you deep knowledge of how computers actually work.",
                            "code_example": '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}',
                            "code_language": "c",
                            "duration_mins": 5,
                            "is_free_preview": True,
                        },
                        {
                            "title": "Variables & Types",
                            "content": "In C, you must declare the type of every variable.\n\nCommon types: int, float, double, char.",
                            "code_example": '#include <stdio.h>\n\nint main() {\n    int age = 25;\n    float gpa = 3.85;\n    char grade = \'A\';\n    \n    printf("Age: %d\\n", age);\n    printf("GPA: %.2f\\n", gpa);\n    printf("Grade: %c\\n", grade);\n    \n    return 0;\n}',
                            "code_language": "c",
                            "duration_mins": 10,
                            "is_free_preview": False,
                        },
                    ],
                },
            ],
        },
        {
            "slug": "java-programming",
            "title": "Java Programming",
            "description": "OOP, collections, real-world Java patterns. All of it.",
            "language": "Java",
            "devicon": "java",
            "level": "Beginner",
            "banner_from": "#ffedd5",
            "banner_to": "#fed7aa",
            "tag_color": "#c2410c",
            "tag_bg": "#ffedd5",
            "badge": "PRO",
            "badge_bg": "#8B5CF6",
            "badge_color": "#fff",
            "total_hours": 12,
            "rating": 4.8,
            "instructor": "Aisha Okonkwo",
            "chapters": [
                {
                    "title": "Java Fundamentals",
                    "lessons": [
                        {
                            "title": "Hello Java",
                            "content": "Java is a compiled, statically-typed language that runs on the JVM.\n\nIt's used in Android development, enterprise systems, and large-scale applications.",
                            "code_example": 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n        \n        int age = 25;\n        String name = "Esz";\n        \n        System.out.println(name + " is " + age + " years old.");\n    }\n}',
                            "code_language": "java",
                            "duration_mins": 5,
                            "is_free_preview": True,
                        },
                    ],
                },
            ],
        },
        {
            "slug": "sql-beginners",
            "title": "SQL for Beginners",
            "description": "Query, join, and shape data with real confidence.",
            "language": "SQL",
            "devicon": "mysql",
            "level": "Beginner",
            "banner_from": "#fef9c3",
            "banner_to": "#fef08a",
            "tag_color": "#a16207",
            "tag_bg": "#fef9c3",
            "badge": "PRO",
            "badge_bg": "#8B5CF6",
            "badge_color": "#fff",
            "total_hours": 6,
            "rating": 4.7,
            "instructor": "Daniel Park",
            "chapters": [
                {
                    "title": "SQL Basics",
                    "lessons": [
                        {
                            "title": "SELECT & WHERE",
                            "content": "SQL (Structured Query Language) is how you talk to databases.\n\nSELECT retrieves data. WHERE filters it.",
                            "code_example": "-- Select all columns\nSELECT * FROM students;\n\n-- Select specific columns\nSELECT name, email FROM students;\n\n-- Filter with WHERE\nSELECT name, grade\nFROM students\nWHERE grade > 80\nORDER BY grade DESC;",
                            "code_language": "sql",
                            "duration_mins": 10,
                            "is_free_preview": True,
                        },
                        {
                            "title": "JOINs",
                            "content": "JOINs combine data from multiple tables.\n\nINNER JOIN returns only matching rows. LEFT JOIN returns all rows from the left table.",
                            "code_example": "-- Students enrolled in courses\nSELECT s.name, c.title\nFROM students s\nINNER JOIN enrollments e ON s.id = e.student_id\nINNER JOIN courses c ON e.course_id = c.id;\n\n-- All students, even without enrollments\nSELECT s.name, c.title\nFROM students s\nLEFT JOIN enrollments e ON s.id = e.student_id\nLEFT JOIN courses c ON e.course_id = c.id;",
                            "code_language": "sql",
                            "duration_mins": 15,
                            "is_free_preview": False,
                        },
                    ],
                },
            ],
        },
    ]

    # ── Build course objects ──
    for cd in courses_data:
        chapters_data = cd.pop("chapters")
        course = Course(**cd)
        db.add(course)
        db.flush()

        lesson_counter = 0
        for ch_idx, chd in enumerate(chapters_data):
            lessons_data = chd.pop("lessons")
            chapter = Chapter(
                course_id=course.id,
                title=chd["title"],
                position=ch_idx,
            )
            db.add(chapter)
            db.flush()

            for l_idx, ld in enumerate(lessons_data):
                lesson_counter += 1
                lesson = Lesson(
                    chapter_id=chapter.id,
                    title=ld["title"],
                    content=ld["content"],
                    code_example=ld.get("code_example"),
                    code_language=ld.get("code_language"),
                    duration_mins=ld.get("duration_mins", 5),
                    position=lesson_counter,
                    is_free_preview=ld.get("is_free_preview", False),
                )
                db.add(lesson)
                db.flush()

                # Add a quiz to the first lesson of each course
                if l_idx == 0:
                    quiz = Quiz(
                        lesson_id=lesson.id,
                        title=f"Quiz: {lesson.title}",
                        pass_score=70,
                    )
                    db.add(quiz)
                    db.flush()

                    # Add sample quiz questions
                    questions = _get_quiz_questions(lesson.title, lesson.code_language or "python")
                    for q_idx, qd in enumerate(questions):
                        q = QuizQuestion(
                            quiz_id=quiz.id,
                            position=q_idx,
                            **qd,
                        )
                        db.add(q)

        course.total_lessons = lesson_counter
        db.commit()


def _get_quiz_questions(lesson_title: str, lang: str) -> list[dict]:
    """Return quiz questions based on lesson content."""
    if "python" in lesson_title.lower() or lang == "python":
        return [
            {
                "question": "What is the output of print(type(42))?",
                "option_a": "<class 'str'>",
                "option_b": "<class 'int'>",
                "option_c": "<class 'float'>",
                "option_d": "<class 'bool'>",
                "correct_answer": "b",
                "explanation": "42 is an integer, so type(42) returns <class 'int'>.",
            },
            {
                "question": "Which keyword defines a function in Python?",
                "option_a": "function",
                "option_b": "func",
                "option_c": "def",
                "option_d": "define",
                "correct_answer": "c",
                "explanation": "Python uses 'def' to define functions.",
            },
            {
                "question": "What does 'print(f\"Hello {name}\")' do?",
                "option_a": "Prints a raw string",
                "option_b": "Prints with variable substitution (f-string)",
                "option_c": "Prints a formatted file",
                "option_d": "Throws an error",
                "correct_answer": "b",
                "explanation": "f-strings (format strings) allow embedding expressions inside string literals.",
            },
        ]
    elif "javascript" in lesson_title.lower() or lang == "javascript":
        return [
            {
                "question": "Which keyword declares a constant in JavaScript?",
                "option_a": "var",
                "option_b": "let",
                "option_c": "const",
                "option_d": "define",
                "correct_answer": "c",
                "explanation": "'const' declares a block-scoped constant that cannot be reassigned.",
            },
            {
                "question": "What is the output of typeof null?",
                "option_a": "'null'",
                "option_b": "'undefined'",
                "option_c": "'object'",
                "option_d": "'boolean'",
                "correct_answer": "c",
                "explanation": "This is a well-known JavaScript quirk — typeof null returns 'object' due to a legacy bug.",
            },
        ]
    else:
        return [
            {
                "question": "What does this code output?",
                "option_a": "Hello World",
                "option_b": "Error",
                "option_c": "Nothing",
                "option_d": "None of the above",
                "correct_answer": "a",
                "explanation": "The code prints 'Hello World' to the console.",
            },
            {
                "question": "Which of these is a variable?",
                "option_a": "print()",
                "option_b": "if",
                "option_c": "x = 10",
                "option_d": "for",
                "correct_answer": "c",
                "explanation": "'x = 10' assigns the value 10 to variable x.",
            },
        ]

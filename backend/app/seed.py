"""Seed the database with 2 demo courses."""
from sqlalchemy.orm import Session
from .models import Course, Chapter, Lesson, Quiz, QuizQuestion, User
from .auth import hash_password


def seed_demo_data(db: Session):
    # Check if data already exists
    if db.query(Course).first():
        return

    # ── Demo user ──────────────────────────────────────────
    demo_user = User(
        name="Demo User",
        email="demo@esz.dev",
        hashed_password=hash_password("password123"),
        provider="credentials",
        role="free",
    )
    db.add(demo_user)

    # ── Course 1: Python Fundamentals ──────────────────────
    python_course = Course(
        slug="python-fundamentals",
        title="Python Fundamentals",
        description="Variables, loops, functions, OOP — from scratch, gently.",
        language="Python",
        devicon="python",
        level="Beginner",
        banner_from="#dbeafe",
        banner_to="#bfdbfe",
        tag_color="#1d4ed8",
        tag_bg="#dbeafe",
        badge="HOT",
        badge_bg="#F472B6",
        badge_color="#fff",
        total_lessons=5,
        total_hours=2,
        rating=4.9,
        instructor="Sarah Chen",
    )
    db.add(python_course)
    db.flush()

    # Chapter 1: Getting Started
    ch1 = Chapter(course_id=python_course.id, title="Getting Started with Python", position=1)
    db.add(ch1)
    db.flush()

    l1 = Lesson(
        chapter_id=ch1.id, course_id=python_course.id,
        title="What is Python?",
        content="""Python is a high-level, interpreted programming language known for its simplicity and readability.

Created by Guido van Rossum and first released in 1991, Python has become one of the most popular programming languages in the world.

Why learn Python?
- Easy to read and write
- Huge community and ecosystem
- Used in web development, data science, AI, automation, and more
- High demand in the job market""",
        code_example="""# Your first Python program
print("Hello, World!")

# Python uses indentation for code blocks
name = "Esz"
print(f"Welcome to {name}!")""",
        code_language="python",
        duration_mins=10,
        position=1,
        is_free_preview=True,
    )
    db.add(l1)
    db.flush()

    # Quiz for lesson 1
    q1 = Quiz(lesson_id=l1.id, title="Python Basics Quiz", pass_score=70)
    db.add(q1)
    db.flush()

    questions_data = [
        ("What does 'print()' do in Python?", "Declares a variable", "Outputs text to the screen", "Creates a function", "Imports a module", "b", "The print() function outputs text to the console/stdout."),
        ("Which keyword defines a variable in Python?", "var", "let", "=", "No keyword needed", "d", "Python is dynamically typed — you just assign a value without declaring the type."),
        ("What is the correct file extension for Python files?", ".python", ".py", ".pt", ".pyt", "b", "Python files use the .py extension."),
    ]
    for i, (q, a, b, c, d, ans, exp) in enumerate(questions_data):
        db.add(QuizQuestion(
            quiz_id=q1.id, question=q,
            option_a=a, option_b=b, option_c=c, option_d=d,
            correct_option=ans, explanation=exp, position=i + 1,
        ))

    l2 = Lesson(
        chapter_id=ch1.id, course_id=python_course.id,
        title="Variables and Data Types",
        content="""Variables in Python are created when you assign a value to a name.

Python has several built-in data types:
- int: Whole numbers (42, -7, 0)
- float: Decimal numbers (3.14, -0.5)
- str: Text strings ("hello", 'world')
- bool: True or False
- list: Ordered collections [1, 2, 3]
- dict: Key-value pairs {"name": "Esz"}""",
        code_example="""# Integer
age = 25
print(type(age))  # <class 'int'>

# Float
price = 9.99
print(type(price))  # <class 'float'>

# String
name = "Python"
print(type(name))  # <class 'str'>

# Boolean
is_active = True
print(type(is_active))  # <class 'bool'>

# List
languages = ["Python", "JavaScript", "Java"]
print(languages[0])  # Python

# Dictionary
student = {"name": "Alice", "grade": 95}
print(student["name"])  # Alice""",
        code_language="python",
        duration_mins=15,
        position=2,
        is_free_preview=False,
    )
    db.add(l2)

    l3 = Lesson(
        chapter_id=ch1.id, course_id=python_course.id,
        title="If/Else Conditionals",
        content="""Conditionals let your program make decisions based on conditions.

Python uses if, elif, and else keywords. Indentation defines the code block.""",
        code_example="""score = 85

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"

print(f"Your grade is: {grade}")  # Your grade is: B""",
        code_language="python",
        duration_mins=12,
        position=3,
        is_free_preview=False,
    )
    db.add(l3)

    # Chapter 2: Functions
    ch2 = Chapter(course_id=python_course.id, title="Functions", position=2)
    db.add(ch2)
    db.flush()

    l4 = Lesson(
        chapter_id=ch2.id, course_id=python_course.id,
        title="Defining and Calling Functions",
        content="""Functions are reusable blocks of code that perform a specific task.

Use the 'def' keyword to define a function. Parameters go in parentheses.""",
        code_example="""def greet(name):
    return f"Hello, {name}!"

# Call the function
message = greet("World")
print(message)  # Hello, World!

# Function with default parameter
def introduce(name, language="Python"):
    return f"I'm {name} and I love {language}!"

print(introduce("Alice"))              # I'm Alice and I love Python!
print(introduce("Bob", "JavaScript"))  # I'm Bob and I love JavaScript!""",
        code_language="python",
        duration_mins=15,
        position=1,
        is_free_preview=True,
    )
    db.add(l4)

    l5 = Lesson(
        chapter_id=ch2.id, course_id=python_course.id,
        title="Loops: For and While",
        content="""Loops let you execute code repeatedly.

'for' loops iterate over sequences. 'while' loops continue until a condition is false.""",
        code_example="""# For loop
for i in range(5):
    print(i)  # 0, 1, 2, 3, 4

# Loop through a list
fruits = ["apple", "banana", "cherry"]
for fruit in fruits:
    print(fruit)

# While loop
count = 0
while count < 3:
    print(f"Count: {count}")
    count += 1""",
        code_language="python",
        duration_mins=12,
        position=2,
        is_free_preview=False,
    )
    db.add(l5)

    # ── Course 2: JavaScript Essentials ────────────────────
    js_course = Course(
        slug="javascript-essentials",
        title="JavaScript Essentials",
        description="DOM, ES6+, async/await — build real interactive things.",
        language="JavaScript",
        devicon="javascript",
        level="Beginner",
        banner_from="#fce7f3",
        banner_to="#fbcfe8",
        tag_color="#be185d",
        tag_bg="#fce7f3",
        badge="HOT",
        badge_bg="#F472B6",
        badge_color="#fff",
        total_lessons=5,
        total_hours=2.5,
        rating=4.8,
        instructor="Marcus Webb",
    )
    db.add(js_course)
    db.flush()

    # Chapter 1: JS Basics
    js_ch1 = Chapter(course_id=js_course.id, title="JavaScript Fundamentals", position=1)
    db.add(js_ch1)
    db.flush()

    js_l1 = Lesson(
        chapter_id=js_ch1.id, course_id=js_course.id,
        title="Introduction to JavaScript",
        content="""JavaScript is the programming language of the web.

Every modern browser has a JavaScript engine built in, making it the only language that runs natively in the browser.

Key facts:
- Created by Brendan Eich in 1995
- Runs in browsers AND servers (Node.js)
- Dynamically typed
- Supports multiple paradigms (OOP, functional, procedural)""",
        code_example="""// Your first JavaScript program
console.log("Hello, World!");

// Variables
let name = "Esz";
const year = 2024;
var oldWay = "avoid this"; // prefer let/const

console.log(`${name} was built in ${year}`);""",
        code_language="javascript",
        duration_mins=10,
        position=1,
        is_free_preview=True,
    )
    db.add(js_l1)
    db.flush()

    # Quiz for JS lesson 1
    jq1 = Quiz(lesson_id=js_l1.id, title="JS Basics Quiz", pass_score=70)
    db.add(jq1)
    db.flush()

    js_questions = [
        ("Which keyword creates a constant in JavaScript?", "var", "let", "const", "define", "c", "const creates a block-scoped constant that cannot be reassigned."),
        ("Where does JavaScript run natively?", "Server only", "Browser only", "Both browser and server", "Neither", "c", "JavaScript runs natively in browsers. Node.js also allows it on servers."),
        ("What does 'console.log()' do?", "Creates a variable", "Prints to the browser console", "Imports a library", "Defines a function", "b", "console.log() outputs messages to the browser's developer console."),
    ]
    for i, (q, a, b, c, d, ans, exp) in enumerate(js_questions):
        db.add(QuizQuestion(
            quiz_id=jq1.id, question=q,
            option_a=a, option_b=b, option_c=c, option_d=d,
            correct_option=ans, explanation=exp, position=i + 1,
        ))

    js_l2 = Lesson(
        chapter_id=js_ch1.id, course_id=js_course.id,
        title="Functions and Arrow Functions",
        content="""Functions are fundamental building blocks in JavaScript.

ES6 introduced arrow functions, which provide a shorter syntax.""",
        code_example="""// Traditional function
function add(a, b) {
    return a + b;
}

// Arrow function
const multiply = (a, b) => a * b;

// Arrow function with body
const greet = (name) => {
    const message = `Hello, ${name}!`;
    return message;
};

console.log(add(2, 3));       // 5
console.log(multiply(4, 5));  // 20
console.log(greet("World"));  // Hello, World!""",
        code_language="javascript",
        duration_mins=12,
        position=2,
        is_free_preview=False,
    )
    db.add(js_l2)

    js_l3 = Lesson(
        chapter_id=js_ch1.id, course_id=js_course.id,
        title="Arrays and Array Methods",
        content="""Arrays are ordered collections. JavaScript provides powerful built-in methods for working with arrays.""",
        code_example="""const numbers = [1, 2, 3, 4, 5];

// map - transform each element
const doubled = numbers.map(n => n * 2);
console.log(doubled); // [2, 4, 6, 8, 10]

// filter - keep elements that pass a test
const evens = numbers.filter(n => n % 2 === 0);
console.log(evens); // [2, 4]

// reduce - combine into single value
const sum = numbers.reduce((acc, n) => acc + n, 0);
console.log(sum); // 15

// find - get first match
const found = numbers.find(n => n > 3);
console.log(found); // 4""",
        code_language="javascript",
        duration_mins=15,
        position=3,
        is_free_preview=False,
    )
    db.add(js_l3)

    # Chapter 2: DOM & Events
    js_ch2 = Chapter(course_id=js_course.id, title="DOM and Events", position=2)
    db.add(js_ch2)
    db.flush()

    js_l4 = Lesson(
        chapter_id=js_ch2.id, course_id=js_course.id,
        title="DOM Manipulation",
        content="""The Document Object Model (DOM) is a tree-structured representation of your HTML page.

JavaScript can read, add, modify, and delete HTML elements using the DOM API.""",
        code_example="""// Select elements
const heading = document.querySelector('h1');
const buttons = document.querySelectorAll('.btn');

// Change text content
heading.textContent = 'New Title';

// Change style
heading.style.color = 'blue';

// Create new element
const div = document.createElement('div');
div.className = 'card';
div.innerHTML = '<h2>Hello</h2><p>World</p>';
document.body.appendChild(div);

// Remove element
div.remove();""",
        code_language="javascript",
        duration_mins=15,
        position=1,
        is_free_preview=True,
    )
    db.add(js_l4)

    js_l5 = Lesson(
        chapter_id=js_ch2.id, course_id=js_course.id,
        title="Event Listeners",
        content="""Events are actions that happen in the browser — clicks, key presses, form submissions, etc.

You can respond to events using event listeners.""",
        code_example="""// Click event
const btn = document.querySelector('#myBtn');
btn.addEventListener('click', () => {
    alert('Button clicked!');
});

// Keyboard event
document.addEventListener('keydown', (e) => {
    console.log(`Key pressed: ${e.key}`);
});

// Form submit
const form = document.querySelector('form');
form.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop page reload
    const formData = new FormData(form);
    console.log(Object.fromEntries(formData));
});""",
        code_language="javascript",
        duration_mins=12,
        position=2,
        is_free_preview=False,
    )
    db.add(js_l5)

    db.commit()
    print("Seed data created successfully!")

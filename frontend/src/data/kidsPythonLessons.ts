type Lesson = {
  title: string;
  explanation: string;
  starter: string;
  expected: string;
  input?: string;
};

export const lessons: Lesson[] = [
  {
    "title": "Hello, Python",
    "explanation": "Python follows instructions from top to bottom. print() shows a message. Put words inside quotes.",
    "starter": "print(\"Hello, stars!\")\nprint(\"I am learning Python.\")",
    "expected": "Hello, stars!\nI am learning Python."
  },
  {
    "title": "Comments",
    "explanation": "A comment starts with #. Python skips it, so use it to explain what the next line does.",
    "starter": "# Show how many stars we found\nprint(3)",
    "expected": "3"
  },
  {
    "title": "Variables",
    "explanation": "A variable is a name for a value. Use = to give the name a value. You can change that value later.",
    "starter": "stars = 2\nprint(stars)\nstars = 4\nprint(stars)",
    "expected": "2\n4"
  },
  {
    "title": "Value types",
    "explanation": "A whole number is an int, a decimal is a float, text is a str, and True or False is a bool. type() tells you what kind of value you have.",
    "starter": "print(type(3).__name__)\nprint(type(3.5).__name__)\nprint(type(\"moon\").__name__)\nprint(type(True).__name__)",
    "expected": "int\nfloat\nstr\nbool"
  },
  {
    "title": "Math operators",
    "explanation": "Use + to add, - to subtract, * to multiply, and / to divide. // gives the whole-number quotient for positive numbers. % gives the remainder, and ** raises a number to a power.",
    "starter": "print(3 + 2, 7 - 2, 3 * 2)\nprint(7 / 2, 7 // 2, 7 % 2, 2 ** 3)",
    "expected": "5 5 6\n3.5 3 1 8"
  },
  {
    "title": "Strings",
    "explanation": "A string is text. len() counts its characters. An f-string puts a value inside a message using curly braces.",
    "starter": "planet = \"Mars\"\nprint(len(planet))\nprint(f\"Hello, {planet}!\")",
    "expected": "4\nHello, Mars!"
  },
  {
    "title": "Read input",
    "explanation": "input() pauses for a line of text. In this editor, type your answer in the Program input box before running.",
    "starter": "name = input()\nprint(f\"Hello, {name}!\")",
    "expected": "Hello, Sky!",
    "input": "Sky"
  },
  {
    "title": "Convert text to numbers",
    "explanation": "input() gives you text. int() converts text like 3 into a whole number so you can do math with it.",
    "starter": "stars = int(input())\nprint(stars + 2)",
    "expected": "5",
    "input": "3"
  },
  {
    "title": "Compare values",
    "explanation": "Use == to check if two values are equal. Use != to check if they differ. Comparisons produce True or False.",
    "starter": "print(3 == 3)\nprint(3 != 3)\nprint(3 < 5)",
    "expected": "True\nFalse\nTrue"
  },
  {
    "title": "Combine conditions",
    "explanation": "and needs both conditions to be true. or needs at least one. not flips True and False.",
    "starter": "print(True and False)\nprint(True or False)\nprint(not False)",
    "expected": "False\nTrue\nTrue"
  },
  {
    "title": "Make decisions",
    "explanation": "if checks the first condition, elif tries another, and else handles everything left. Indent the lines that belong to each branch.",
    "starter": "stars = 3\nif stars == 0:\n    print(\"Start here\")\nelif stars < 5:\n    print(\"Keep exploring\")\nelse:\n    print(\"Ready!\")",
    "expected": "Keep exploring"
  },
  {
    "title": "Lists and indexing",
    "explanation": "A list keeps items in order. The first index is 0. append() adds an item to the end, and a slice picks part of the list.",
    "starter": "colors = [\"blue\", \"gold\"]\ncolors.append(\"green\")\nprint(colors[0])\nprint(colors[1:])",
    "expected": "blue\n['gold', 'green']"
  },
  {
    "title": "For loops",
    "explanation": "A for loop visits each item in order. range(3) gives 0, 1, and 2.",
    "starter": "for number in range(3):\n    print(number)",
    "expected": "0\n1\n2"
  },
  {
    "title": "While loops",
    "explanation": "A while loop repeats as long as its condition is true. Change the counter inside the loop so it can finish.",
    "starter": "count = 3\nwhile count > 0:\n    print(count)\n    count = count - 1",
    "expected": "3\n2\n1"
  },
  {
    "title": "Dictionaries",
    "explanation": "A dictionary connects keys to values. Look up a value by writing its key inside square brackets.",
    "starter": "moons = {\"Earth\": 1, \"Mars\": 2}\nprint(moons[\"Mars\"])",
    "expected": "2"
  },
  {
    "title": "Tuples and sets",
    "explanation": "A tuple stores items in order and cannot be edited in place. A set keeps only one copy of each value.",
    "starter": "point = (2, 5)\ncolors = {\"blue\", \"gold\", \"blue\"}\nprint(point[1])\nprint(len(colors))",
    "expected": "5\n2"
  },
  {
    "title": "Functions",
    "explanation": "def names a set of instructions you can reuse. An argument goes into a function. return gives a value back.",
    "starter": "def double(number):\n    return number * 2\n\nprint(double(4))",
    "expected": "8"
  },
  {
    "title": "Import a module",
    "explanation": "A module groups useful Python tools. Import math to use tools like sqrt(), which finds a square root.",
    "starter": "import math\nprint(math.sqrt(9))",
    "expected": "3.0"
  },
  {
    "title": "Read and handle errors",
    "explanation": "Some mistakes cause an error while Python is running. try runs code that might fail. except ValueError handles an invalid value, like asking int() to turn a word into a number.",
    "starter": "try:\n    print(int(\"moon\"))\nexcept ValueError:\n    print(\"Please use a whole number.\")",
    "expected": "Please use a whole number."
  },
  {
    "title": "Read and write files",
    "explanation": "Use with open() to open a file and close it automatically. Mode w writes text. Mode r reads it back. This editor uses temporary files inside the browser.",
    "starter": "with open(\"stars.txt\", \"w\") as file:\n    file.write(\"Three stars\")\n\nwith open(\"stars.txt\", \"r\") as file:\n    print(file.read())",
    "expected": "Three stars"
  }
];

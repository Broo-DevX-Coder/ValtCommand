# Project A: command-line score helper

Skip this if you already know how to combine input, functions, loops, and formatted output in a command-line script.

## Goal and prerequisites

Build a small score summary tool using string input, two fixed scores, a loop, a grading function, and named format placeholders. You need `valtc` installed. ValtCommand 1.0.0 has no packaging tool, so this `.vlt` file cannot be bundled as a standalone executable and the user needs `valtc` installed. The language also has no `int()`, `float()`, or `str()` conversions, so this tool asks for a name only and keeps its scores fixed.

## Example

Save the code as `project-a.vlt`:

```vlt
SET name<str> = CALL input prompt<str>:"Your name: " END
SET score1<int> = 78
SET score2<int> = 82
SET total<int> = 0
FOR SET index<int> = 0; GET index < 2; SET index = GET index + 1 THEN
    IF GET index == 0 THEN
        SET total = GET total + GET score1
    ELSE THEN
        SET total = GET total + GET score2
    END
END
FUNCTION grade(total<int>)->str
    IF GET total >= 160 THEN
        RETURN "A"
    ELSE THEN
        IF GET total >= 150 THEN
            RETURN "B"
        ELSE THEN
            RETURN "C"
        END
    END
END
SET grade_text<str> = CALL grade total<int>:GET total END
SET message<str> = CALL format text<str>:"{name}: total {score}, grade {grade}" name<str>:GET name score<int>:GET total grade<str>:GET grade_text END
CALL println value<str>:GET message END
```

**Expected output — Standard output** (after entering `Sara` at the prompt):

```text
Your name: Sara: total 160, grade A
```

**What each line does**

- Line 1 asks for a name and stores the input as `str`; lines 2–3 set the fixed scores.
- Lines 4–11 initialize the total and add each score in a two-pass `FOR` loop. Its header has an initializer, boolean condition, and update separated by semicolons.
- Lines 12–22 define `grade(total<int>)->str`. The nested `IF` / `ELSE THEN` chain returns one grade string.
- Lines 23–24 call the function and format named placeholders into `message`; line 25 prints it.

Run it from the folder containing the file:

```sh
valtc --file project-a.vlt
```

## Common mistakes

- Use `GET` when reading a variable, including in the loop condition and format arguments.
- In a function call, the argument label `total` must match the function parameter name.
- Type a name and press Enter; this version does not parse numeric input.

## Going deeper (optional)

[Built-in functions reference](../../Language-references/built-in-functions.md)

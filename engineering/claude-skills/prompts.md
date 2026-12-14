# Prompts

Ready prompts to start a Claude Code session in this repo. Paste one, fill the `<...>`, and send. Each one sends
Claude down the [reading route](rules/reading-route.md) first, so it reads the same files in the same order every
time.

## Start any session

```text
اقرا CLAUDE.md وAGENTS.md، وبعدين engineering/claude-skills/rules/reading-route.md وامشي عليه خطوة خطوة.
ما تقراش حاجة برا المسار، وما تفترضش أي حاجة: لو معلومة ناقصة اسألني باختيارات.
```

## What's next

```text
امشي على reading-route لحد الخطوة 2، وقولي التاسك اللي عليها الدور من جدول Now في engineering/tasks/README.md،
وإيه اللي هتقراه ليها من الخطوة 4. ما تكتبش كود.
```

## Plan new work

```text
/plan-task <الشاشة أو الفيتشر في سطر، والنطاق، واللي برا النطاق>
```

## Groom an old or To Do task

```text
/groom-task <TXXX>
```

## Build a Ready task

```text
/implement-task <TXXX>
```

## Fix a bug

```text
/debug-task <العرَض: الصفحة، الخطوات، المتوقع، اللي حصل>
```

## Close a session

```text
اقفل المسار بالعكس: ملف التاسك، README الفولدر، جدول Now والـ Index في engineering/tasks/README.md، وكل doc
اتغير (docs-stay-current). وبعدين اديني تقرير A لحد G من AGENTS.md ولستة الملفات عشان أعمل commit.
```

## Make a skill from a repeated prompt

```text
/create-skill <البرومبت اللي بيتكرر، وبيتعمل إمتى، ومش المفروض يعمل إيه>
```

## Coordinator dispatch

```text
اقرا engineering/claude-skills/rules/reading-route.md وامشي عليه، وبعدين نفّذ: /implement-task <TXXX>
(أو /plan-task <الطلب> أو /debug-task <العرَض>). سجّل في engineering قبل التقرير، وابعت git block واحد.
```

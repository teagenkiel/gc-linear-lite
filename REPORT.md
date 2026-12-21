# GC AI - Take Home Interview Project Report

**Teagen Kiel**

## Intro

I decided on the “Linear” project for a few reasons, the biggest one being a mostly unsatisfactory experience with project-tracking software in the past (_cough_ Jira _cough_). I focused the app to gear toward engineering teams in order to incorporate my own user feedback into the design. I opted for a simple and clear grid design with color to visualize the tasks of work and their qualities, and came up with a new design idea focused on a user success path of a task “ascending” from the bottom of the screen to the top. I ended up calling the app “Rapture” to succinctly demonstrate this idea (maybe a bit biblical for the workplace, but I thought it captured the notion well).

## Design

My first step in determining a design was to figure out the business values. If I were to pitch this to an investor, or sell to a business, how could I argue that this product could make profit?

Here are the main values I determined:

1. Operational efficiency
2. Process standardization
3. Organizational visibility
4. Data-informed decision-making

From there, I thought about what features in the product could allow teams to move more efficiently and gain insight on processes. I thought about what I disliked from task management systems such as Jira. Also, what does user success and failure look like?

I determined that some common user failure modes are in unclear paths to success, clunky UI, and verbose task details that aren’t utilized by every user.

I questioned myself, how can we make the success path for a task obvious, while allowing for clear visibility over a backlog and currently in-flight tasks?

Why not utilize the common idea of gratification when something rises to the top to signal a successful user journey?

I also wanted users to recognize hot-ticket items at a glance; I thought of the idea to use color as a clear signifier of priority. Then, developers know exactly what to grab next, and managers would be able to tell which in-flight tasks need the most attention.

These became the two main paths behind the design. Tasks will rise in a path from the bottom of the screen to the top over their lifecycle, will be organized in grids to get a clear picture of overall project status, and make use of color and organization to distinguish tasks from each other and maintain a flow.

## What Changed From The Design

Largely, the design I thought up stayed mostly intact throughout the process. Some things changed: at first I had the backlog as a priority x points matrix, but this evolved into more of a queue-based design, so the next-ready task appeared in the top left. I wanted to include an analytics section, where an organization leader could view project/team metrics to feed an improvement loop, or make decisions about a product, but I didn't get to that in the interest of time.

## AI Process

I like to think that effective AI development follows two critical paths: context and guardrails. In order to have trust in my process that the AI tools could do the job, I used many techniques that allowed these two paths to take hold.

### Context

**Spec-driven development:** I utilized a method of interview before starting any tasks to ensure a common understanding of the task at hand between me and the agent. I utilized the [`/grill-with-docs`](https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md) skill to have a session where the agent relentlessly "grills" me over a specific subject, builds a specification out of it, and manages a [GLOSSARY.md](https://github.com/teagenkiel/gc-rapture/blob/main/GLOSSARY.md) of shared language. I utilized this at every step, first to initially scope out the work from a high level, and then before every chunk to define the work, catch edge cases, and build a shared understanding before implementing.

**Code standards:** I utilized a [code-standards.md](https://github.com/teagenkiel/gc-rapture/blob/main/docs/code-standards.md) file where I defined my personal preferences for code structure and style. By referencing this in [AGENTS.md](https://github.com/teagenkiel/gc-rapture/blob/main/AGENTS.md), I was able to let the agent enforce coding rules to work using my own coding patterns. As the agent overreached in PRs, I was able to declare more rules, enforce behaviors, and bring the codebase in line with how I wanted it to be.

**UI Design:** I utilized a method shared by Google, called [DESIGN.md](https://github.com/google-labs-code/design.md). The [DESIGN.md](https://github.com/teagenkiel/gc-rapture/blob/main/DESIGN.md) defines a foundation for the UI and specific style codes/tokens to be used throughout the design. This is attached in [AGENTS.md](https://github.com/teagenkiel/gc-rapture/blob/main/AGENTS.md) to be used in every iteration, and allows the agent to make better UI decisions in developing a look-and-feel throughout the app. I generated this app's [DESIGN.md](https://github.com/teagenkiel/gc-rapture/blob/main/DESIGN.md) based off of the actual GC AI platform, pulling down the html/css files from the actual site and generating a [DESIGN.md](https://github.com/teagenkiel/gc-rapture/blob/main/DESIGN.md) based off of that.

### Guardrails

Guardrails are an important trust factor in ensuring that the agent is shipping quality, bug-free code.

The main way I implemented guardrails into my process was through code review skills. The main one I used was [`/code-review-and-quality`](https://github.com/addyosmani/agent-skills/blob/main/skills/code-review-and-quality/SKILL.md) which does a five-point analysis on the code: correctness, readability/simplicity, architecture, security, and performance. I also always used a different model than the one I developed with to execute this skill. This gave me confidence that the code matched the spec, and that I didn't metaphorically push any API keys to prod.

Another factor here is AI slop. Often, AI will make things more verbose and complicated than they need to be. I utilized a solid human review over every PR to mitigate this, but I also used skills such as [`/code-simplification`](https://github.com/addyosmani/agent-skills/blob/main/skills/code-simplification/SKILL.md) to simplify the agent's output. I also utilized husky for pre-commit linting with opinionated rules (see [oxlint-config](https://github.com/cloudflare/oxlint-config)) to ensure that general code syntax wasn't falling into any anti-patterns.

**Tests:** Another guardrail that can be used in development, obviously, is tests. I wanted to implement both unit tests and a couple of end-to-end tests, mostly for the purpose of catching regressions, however I didn’t get to it in the interest of time. I think tests are an essential guardrail in any normal development process, as they ensure that behavior stays consistent across new features and refactors.

## What I determined to be “good”

Grilling with the agents gave me a high level of trust that it would know exactly how I wanted the product to be before implementing it. It still did expand scope and overreach though, and I was able to catch these things early by reviewing tickets and specs.

I determined the code was ready to merge when there were no unfamiliar patterns and/or language. For example, I recognized the agent spit out a `canonicalize` function when dealing with filters. It thought the comparison needed to compare every field value in order, which wasn’t the case. We can utilize set comparison for every field to determine if a task field value is in a filter.

## Iterative Improvements

On every iteration, I reviewed AI output and PRs carefully to discover where it was overreaching. After instructing a fix, I made it make a new rule in [code-standards.md](https://github.com/teagenkiel/gc-rapture/blob/main/docs/code-standards.md) to ensure the overstep wouldn’t occur again. This led to an exponential rise in trust as I was more confident that it would get it right on the first try.

I also iterated a lot on the design. After things got to a state where I could use it, I went through some common user flows and made adjustments to the design where necessary. For example, adding shortcuts to toggle the main panes open or closed.

Over time, I learned how useful the reviewing skills could be. I picked up [`/code-simplification`](https://github.com/addyosmani/agent-skills/blob/main/skills/code-simplification/SKILL.md) more and more, it was making great judgements to make things more DRY. Also, [`/code-review-and-quality`](https://github.com/addyosmani/agent-skills/blob/main/skills/code-review-and-quality/SKILL.md) often tested on a throwaway DB and tested the keyboard shortcuts on a headless browser, and found a ton of bugs/edge cases that I otherwise might have missed.

I also realized how I could tune my process better. In the beginning, I often skipped the step where the development agent could create a plan before executing, and just let it do its thing to then review the output rigorously in the PR. I was still able to successfully adjust here and roll things back, however I realized I could be more token-efficient by catching things earlier, and also increase my comprehension of the code by reviewing high-level concepts earlier. I started asking for a development plan before implementation in the later stages.

## What didn’t work?

I really liked the idea behind the [DESIGN.md](https://github.com/teagenkiel/gc-rapture/blob/main/DESIGN.md) file, and it did work to some extent. However, I still felt the design seemed a bit vibe-codey, and lacked that human touch before I intervened. The agent felt a need to make it specific to the app rather than a foundational document as well, it took some corralling to stop that behavior.

I wanted to use GPT 6.2-Sol and Codex for my reviewing agent, but I got pretty unsatisfactory results early on, it made a lot of dumb mistakes. I switched to Opus 5.5 for reviews which was a lot better.

### Agent loops

I would have enjoyed running a more loop-based agent process, where my development and review agents would have been activated by a cron, and check over a control plane (Linear tickets marked "ready for agent", open PRs).

The tradeoff here was more work tuning and less trust in the code initially. The exponential trust curve may not have been effective until I more time spent iterating. Things could have also spun out of control quickly. I decided to forgo this approach in the interest of time and saving the trust I had in my code.

## Conclusion

I had a great time working on this project and wish I had the time to do more! I would have loved to integrate an MCP server into this to allow agents to interact with tasks.

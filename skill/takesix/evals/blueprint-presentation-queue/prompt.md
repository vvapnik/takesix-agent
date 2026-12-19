---
tags: [blueprints]
max_turns: 50
timeout_seconds: 1500
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

I'm giving a 15-minute talk to my team about moving our cron jobs to a job queue. My notes: we have 40 cron jobs on one server and nobody owns the crontab. The nightly export to our biggest customer failed for nine nights in a row and we only learned it from them. Slow runs overlap with the next run and lock the same rows. We looked at a hosted queue (managed, but one more vendor), Redis (fast, but can lose jobs) and a table in our Postgres (backed up, already running) and chose Postgres. A scheduler inserts rows, workers take the next free row with SKIP LOCKED, so two workers never take the same job; a failed job is retried after 1, 5 and 30 minutes, then somebody is paged. We moved one job a day, noisiest first. Six months later a failure is noticed in under 10 minutes instead of days. Make the presentation in the current folder as `queue-talk.takesix.json`.

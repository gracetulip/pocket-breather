# Pocket Breather

An emotional quick-charge and micro-break experience that gives users legal permission to step away for a minute without turning rest into a tracked habit or KPI.

## Language

### Core Experience

**Fatigue State**:
One of five emotional or physical entry points (`Brain Fog`, `A Bit Lonely`, `Bored / Flat`, `Do Nothing`, `Low Battery`) that anchors a **Draw** and determines its visual palette, emotional tone, and prompt pool.
_Avoid_: Mood, category, tag, mode

**Break Card**:
A single ephemeral, low-friction micro-break prompt designed to last roughly 30–60 seconds with zero social pressure before ending in a gentle **Dissolve** and **Closure Moment**.
_Avoid_: Task, activity, tip, exercise, quest

**Context Slice**:
A situational environment (`Desk Stealth`, `Commute Airlock`, `Home Breather`, `Late-Night Loneliness Rescue`) used to prevent mismatched **Break Cards** when filtering is enabled.
_Avoid_: Scene, scenario, location, profile

**Time-of-Day Solidarity**:
A quiet, real-clock contextual whisper shown on `A Bit Lonely` **Break Cards** reflecting the user's actual local time of day, never using fabricated live user counts.
_Avoid_: Live counter, presence count, social feed

### Draw & Guardrail Mechanics

**Draw**:
A single attempt to find a **Break Card** for a chosen **Fatigue State**, permitting up to two **Skips** before resolving into a **Free Pass Fallback** or a natural **Dissolve**.
_Avoid_: Spin, roll, pull, round

**Skip**:
A guilt-free swap of the current **Break Card** within a **Draw** that carries no penalty or failure state.
_Avoid_: Reject, fail, pass, reroll, quietly skip

**Dissolve**:
The slow, automatic fade-out of a **Break Card** once its duration elapses, triggered by peripheral time progression rather than a ticking countdown clock.
_Avoid_: Timeout, expiration, auto-close, dismiss

**Closure Moment**:
A calm two-second pause on the cream canvas after a **Break Card** finishes its **Dissolve**, giving quiet permission to close the app before the **Fatigue State** selector reappears.
_Avoid_: Completion screen, success state, reward screen, summary

**Free Pass Fallback**:
The third-attempt **Break Card** surfaced when a **Draw** reaches its **Skip** cap, pulled from `Do Nothing` as an unconditional free pass with no **Skip** button that ends naturally via **Dissolve**.
_Avoid_: Fallback card, mercy card, timeout card, slacking fallback

**Session**:
A contiguous span of app use, ending after five minutes of inactivity, used solely to detect consecutive `Low Battery` **Draws**.
_Avoid_: Streak, visit, run

**Low Battery Downgrade**:
The automatic reduction of a third or subsequent consecutive `Low Battery` **Draw** within the same **Session** to a low-stimulation pastel presentation without high-contrast accents.
_Avoid_: Cooldown, throttle, dim mode, sleepy downgrade

**Shuffle Bag**:
A per-**Fatigue State** pool of unseen **Break Cards** that avoids back-to-back repeats and refills silently when exhausted, without recording completion history.
_Avoid_: History, log, deck progress

### Quiet Preferences

**Soft Cue**:
An optional, non-intrusive visual readiness indicator (20-minute or 35-minute cadence) shown only as a subtle glow or badge—with no sound, modal, or system notification—that never locks **Draws**.
_Avoid_: Alarm, reminder, notification, timer

**Ending Cue**:
An optional, opt-in (default off) gentle synthesized chime and subtle haptic tap played as a **Break Card** begins its **Dissolve**, letting users close their eyes or look away without peeking at the screen.
_Avoid_: Alarm, ringtone, alert, beep

**Quiet at Desk**:
A persistent preference toggle that restricts **Draws** to **Break Cards** tagged for the `Desk Stealth` **Context Slice** so no prompt feels visibly awkward in a shared workspace.
_Avoid_: Stealth mode, office mode, filter preset

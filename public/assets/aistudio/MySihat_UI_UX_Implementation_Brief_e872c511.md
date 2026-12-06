# MySihat --- UI/UX Redesign & Product Improvement Implementation Brief

**Purpose:** This document is the implementation brief for Google AI
Studio (or another AI coding agent) to improve the existing MySihat
application. Treat the current repository as the source of truth for
existing functionality.

**Primary instruction:** Improve the product's visual design,
information architecture, usability, and content clarity **without
breaking existing working functionality**. You may reorganize
components, change page layouts, replace UI libraries, or change file
formats/architecture when necessary. However, preserve the underlying
user workflows, calculations, data behavior, and working features unless
a change is explicitly requested below.

------------------------------------------------------------------------

## 1. Product direction

### Product vision

MySihat should feel like a beginner-friendly wellbeing companion that
helps people:

1.  Understand their current wellbeing and fitness habits.
2.  Know what practical action to take today.
3.  Learn how to exercise and build healthier habits safely.
4.  Track consistency without making users feel guilty for missing a
    day.
5.  Find relevant community health and wellbeing services in Malaysia.

### Suggested positioning

> **MySihat --- Your beginner-friendly wellbeing companion.**\
> Understand your body, build healthier habits, and navigate the right
> community health services.

### Target users

-   Beginners who want to become healthier but do not know where to
    start.
-   People who struggle to find understandable, reliable fitness and
    nutrition guidance.
-   Users who need help building sustainable habits rather than
    following an intense short-term challenge.
-   Malaysian users who may benefit from relevant community health and
    wellbeing service information.

### Product principles

-   **Beginner-first:** Explain unfamiliar terms and avoid assuming
    users already understand fitness or nutrition.
-   **Action over data overload:** Every important metric should help
    users understand what to do next.
-   **Encouraging, not judgmental:** Missed days are normal. Never shame
    users for inconsistency.
-   **Transparent:** Clearly distinguish estimates, educational
    suggestions, verified service information, and user-entered data.
-   **Non-diagnostic:** MySihat is not a medical device, diagnosis tool,
    injury assessment, or substitute for a healthcare professional.
-   **Trust before novelty:** Do not present a demo, estimate, or
    rule-based suggestion as a verified AI capability.

------------------------------------------------------------------------

## 2. Non-negotiable implementation rules

Before editing the application:

1.  Inspect the entire existing repository and understand the current
    component structure, state management, calculations, routes, and
    dependencies.
2.  Identify all existing user-facing features and their data
    dependencies.
3.  Preserve existing working functionality, including:
    -   Onboarding and profile setup.
    -   Overview/dashboard.
    -   3D body visualization and muscle/recovery display.
    -   Exercise selection, exercise swapping, workout logging, sets,
        reps, weight, previous-set reference, rest timer, and workout
        completion.
    -   Food logging, meal categories, portion adjustment, duplication,
        deletion, calorie and macronutrient totals, and relevant
        nutrition indicators.
    -   Sugar Guard and other nutrition indicators.
    -   Weight check-ins, consistency/streak tracking, and profile
        settings.
    -   Existing calculations, demo data, and reset/demo flows.
4.  Do not remove a feature simply because its current UI is
    inconvenient. Redesign it or move it to a more appropriate location.
5.  You may change the file structure, component architecture, styling
    system, icon library, chart library, or UI component format if this
    improves maintainability. Update imports, scripts, and documentation
    accordingly.
6.  Do not introduce a backend or external service dependency unless it
    is necessary and configured. The current browser-local persistence
    behavior must continue working.
7.  Do not silently change health, nutrition, calorie, recovery, or
    exercise calculations. If a calculation needs correction, document
    the old behavior, the proposed change, and the reason before
    implementing it.
8.  Do not invent data, service providers, opening hours, prices,
    contact details, medical claims, or source citations.
9.  Do not leave dead buttons, fake interactions, placeholder links, or
    controls that look functional but do nothing.
10. After implementation, run the available build and test commands, fix
    errors, and report any remaining limitations.

### Required final output from the coding agent

At the end, provide: - A summary of UI/UX changes. - A list of features
preserved. - A list of calculations or business logic changed (or
explicitly state none). - Build and test results. - Any data, API, or
service information that still needs verification. - Any known
limitations.

------------------------------------------------------------------------

## 3. Visual design system

### Desired visual direction

Create a **modern, calm, trustworthy wellness product**. It should feel
more distinctive and polished than a generic admin dashboard, but it
should not look like a hospital management system or an overly
aggressive gym application.

Use the following direction as the default:

-   Warm off-white or very light neutral page background.
-   Deep forest green as the primary brand color.
-   Sage or muted green for secondary surfaces and supportive
    information.
-   White or subtly tinted cards with restrained borders and soft
    shadows.
-   Amber for caution or attention.
-   Red only for genuinely important warnings or unsafe states.
-   Dark charcoal/green-black for primary text.
-   A consistent typography system such as Inter or Manrope.

Suggested palette (adjust if needed for contrast and consistency):

  Role              Suggested color
  ----------------- -----------------
  Main background   `#F7F8F4`
  Primary surface   `#FFFFFF`
  Primary brand     `#176B52`
  Dark brand        `#104B3C`
  Soft sage         `#E7F0E9`
  Primary text      `#17231F`
  Secondary text    `#68756E`
  Border            `#E3E9E4`
  Caution           `#D99A32`
  Critical          `#C94C4C`

These are starting tokens, not mandatory exact values. Ensure
WCAG-friendly contrast, especially for small text and status labels.

### Typography and hierarchy

-   Use a clear type scale: page title, section heading, card title,
    body, caption, and metadata.
-   Avoid making every card title large or bold.
-   Use sentence case, concise labels, and plain language.
-   Keep line lengths comfortable and avoid dense paragraphs in
    dashboard cards.
-   Use tabular numerals for metrics where appropriate.

### Components and spacing

-   Establish consistent spacing, border radius, card padding, button
    heights, and input styles.
-   Use cards only when they create meaningful grouping. Avoid placing
    every small item in its own card.
-   Prefer subtle dividers and whitespace over excessive borders.
-   Use one consistent icon family and consistent icon sizing.
-   Make loading, empty, error, success, disabled, and selected states
    visually distinct.
-   Use small, restrained motion for transitions and feedback. Respect
    reduced-motion preferences.

### Responsive behavior

Design mobile-first and verify desktop layouts.

-   Mobile: single-column content, comfortable touch targets, compact
    navigation, no horizontal overflow.
-   Tablet: use two-column layouts where content benefits from
    comparison.
-   Desktop: use a balanced content grid and avoid stretching text or
    small cards across the entire screen.
-   Interactive elements should have comfortable touch targets (ideally
    around 44 × 44 px).
-   Charts, the 3D model, and tables must remain usable on narrow
    screens.

------------------------------------------------------------------------

## 4. Information architecture and navigation

Organize the app around a small number of clear destinations. Preserve
existing routes and functionality where possible.

Suggested primary navigation:

1.  **Overview** --- today's status and next actions.
2.  **Activity** --- exercise plans, workout logging, and recovery.
3.  **Nutrition** --- food diary and nutrition indicators.
4.  **Services** --- community health and wellbeing service navigation,
    if the existing project contains this feature.
5.  **Profile** --- personal details, targets, check-ins, and settings.

If the existing app already uses different route names or a working
navigation model, adapt this structure without breaking deep links or
state.

Navigation requirements: - Clearly indicate the active page. - Use
understandable labels and recognizable icons. - Avoid hiding important
features behind ambiguous icons. - On mobile, use a compact bottom
navigation or another familiar pattern. - Keep secondary actions such as
demo reset and account/profile settings out of the main action
hierarchy.

------------------------------------------------------------------------

## 5. Overview page --- highest priority

### Main objective

Within a few seconds, users should understand:

1.  How am I doing today?
2.  What is one useful thing I can do next?
3.  What should I pay attention to?

The Overview page should not feel like a wall of unrelated metrics.

### Recommended content order

#### A. Welcome and date context

-   A short greeting or neutral welcome.
-   Display the current day/date.
-   Avoid excessive motivational slogans.
-   If the user has not completed onboarding, guide them to complete it.

#### B. Daily wellbeing summary

Show a clear, understandable summary rather than presenting a score
without explanation.

If the current readiness score is retained: - Consider renaming it to
**Daily Wellbeing Indicator** or another non-medical term. - Explain
which inputs contribute to it. - State clearly that it is an educational
estimate, not a medical assessment or permission to exercise. - Do not
use green status to imply that a user is medically safe to train. - Do
not imply that a low score diagnoses a problem.

The existing readiness calculation appears to use: - Recovery: 50%. -
Protein completion: 30%. - Sugar adherence: 20%.

This calculation does not currently represent a complete picture of
wellbeing. In particular, it may not account for sleep, subjective
fatigue, pain, illness, stress, or other relevant factors. Do not hide
this limitation.

Preferred improvement: - Add an optional, lightweight daily check-in for
sleep quality/duration, energy or fatigue, and pain/discomfort. - Make
it possible to skip the check-in. - If these new inputs are not
implemented, explicitly describe the score as a limited indicator based
on the data actually available. - Never infer that the user is ready to
train based only on this score.

#### C. One primary next action

Display one clear recommendation or next step, such as: - Complete a
planned workout. - Consider a rest or light-activity day. - Add a
protein-containing food to a meal. - Review a recovery or nutrition
explanation. - Explore a relevant community service.

Recommendations must be traceable to available data and should include a
short reason. Avoid giving multiple competing calls to action.

#### D. 3D body and muscle recovery visualization

Keep the 3D body model as a key visual differentiator.

Improve it by: - Giving it enough visual space to be understood. -
Providing a clear legend for muscle/recovery states. - Using consistent
status colors and labels. - Making selected muscle groups understandable
on mobile. - Providing an accessible text alternative or list view for
users who cannot interact with the 3D model. - Explaining that it is a
simplified educational visualization, not medical anatomy or a
diagnosis. - Avoiding exaggerated anatomical detail or claims of precise
tissue recovery.

The 3D model should support the user's understanding, not overpower the
rest of the page.

#### E. Weekly consistency / streak

Use a compact weekly tracker or streak strip rather than a large
calendar.

-   Show days with meaningful activity or completed habits.
-   Do not mark rest days as failures.
-   Distinguish workout completion from general wellbeing habits if both
    are tracked.
-   Explain what counts toward a streak.
-   Avoid encouraging exercise every day simply to preserve a streak.

#### F. Supporting metrics

Show only a small number of useful metrics on the Overview page. Move
detailed information to the relevant page.

Possible supporting metrics: - Protein progress. - Water or nutrition
progress, only if reliably tracked. - Workout completion. - Recovery
overview.

Do not show duplicate versions of the same metric in multiple large
cards.

------------------------------------------------------------------------

## 6. Activity / Exercise page

### Main objective

Make it easy for a beginner to understand a workout, perform it, record
it, and learn from previous performance.

### Workout structure

At the top, show: - Workout title or focus. - Estimated duration only if
the app has a defensible estimate. - Completion progress, such as
`3 of 5 exercises` or `8 of 15 sets`. - A clear start/resume action when
applicable.

### Exercise cards

Each exercise should display: - Exercise name. - Target muscle group. -
A clear movement demonstration or animation, where available. - Sets and
rep target. - Optional short form cues. - Relevant safety note, where
needed. - Previous performance in a visually secondary style.

Keep the existing previous-set reference feature. For example:

`Previous: 20 kg × 10 reps`

Use muted, lower-emphasis text so it informs the user without competing
with the current set inputs.

### Set logging

Preserve: - Weight input. - Repetition input. - Set completion. -
Previous-set reference. - Exercise swapping. - Workout completion.

Improve: - Inputs must be easy to tap and edit on mobile. - Clearly
distinguish the current set from completed sets. - Validate impossible
or empty values without frustrating the user. - Avoid accidental loss of
logged sets when navigating away. - Show progress through the workout. -
Provide clear feedback after a set is saved.

### Rest timer

-   Make the active rest timer easy to see.
-   Provide clear start, pause, resume, and reset behavior if supported.
-   Do not make the timer block the user from accessing other workout
    information.
-   Ensure the timer remains accurate and does not rely on a fragile
    visual countdown alone.

### Exercise swapping

Preserve the existing exercise swap logic and its muscle-group
relevance.

-   Explain why an alternative is suggested.
-   Make it clear when an alternative changes the target muscle or
    equipment requirement.
-   Do not imply that two exercises are medically or biomechanically
    identical.

### Progression and deload suggestions

Keep the existing progression/deload feature, but present it as an
**educational suggestion**, not an instruction.

-   Show the reason behind the suggestion.
-   Let the user decide whether to apply it.
-   Avoid automatic weight increases.
-   Include a clear reminder to stop if an exercise causes pain.
-   Do not treat a readiness score as sufficient evidence that
    increasing load is safe.

### Beginner education

Add concise, contextual explanations for: - Sets and reps. - Progressive
overload. - Rest between sets. - Recovery. - Deloading. - Difference
between normal effort and pain/discomfort.

Use expandable "Why?" or "Learn more" sections so the main workout flow
remains clean.

------------------------------------------------------------------------

## 7. Nutrition / Food page

### Main objective

Help users understand their food intake without overwhelming them with
numbers or implying false precision.

### Recommended content hierarchy

1.  Daily calories and macronutrients.
2.  A simple progress visualization.
3.  Sugar Guard / key nutrition indicators.
4.  Food diary grouped by meal.
5.  Add-food action.

### Calories and macronutrients

Preserve: - Calories. - Protein. - Carbohydrates. - Fat. - Existing
daily target calculations. - Meal-based food logging.

Improve: - Clearly distinguish consumed amount from daily target. - Use
progress bars with labels and values, not color alone. - Avoid implying
that targets are exact medical prescriptions. - Make it easy to see
which nutrient needs attention without creating guilt.

### Sugar Guard and nutrition indicators

Preserve the current Sugar Guard and available indicators such as sugar,
sodium, fiber, and iron.

Important content rules: - Clearly explain what each indicator means. -
State whether the value is an estimate, a user-entered value, or derived
from a food database. - Do not describe total sugar as equivalent to
free sugar or added sugar. - Do not label a food as universally "good"
or "bad." - Avoid fear-based language. - If a nutrient is not available
for a food item, do not silently treat the missing value as zero.

### Food diary

Preserve: - Breakfast, lunch, dinner, and snacks grouping. - Add food. -
Portion adjustment. - Duplicate food entry. - Delete food entry. - Daily
totals.

Improve: - Make meal sections easy to scan. - Show food name and portion
clearly. - Keep edit controls discoverable. - Confirm destructive
actions when appropriate. - Provide a helpful empty state for meals with
no entries. - Make adding a food item the most obvious action.

### Food data transparency

Nutrition values are estimates unless verified from a reliable source
and exact serving information.

-   Display a concise estimate disclaimer.
-   Identify the food data source where possible.
-   Do not imply that a barcode scan or voice input is connected to a
    complete commercial food database unless it actually is.
-   If barcode or voice features are limited to a demo dataset, label
    them as demo/limited functionality.
-   Never invent nutrient values to fill missing fields.

------------------------------------------------------------------------

## 8. Profile and personal targets

Preserve: - User profile information. - Height and weight fields. -
BMI/BMR and target estimates where already implemented. - Daily calorie
and macronutrient targets. - User overrides. - Weight check-ins. -
Consistency/streak information. - Onboarding rerun and demo reset.

Improve the content: - Explain BMI as a rough screening measure, not a
complete health assessment. - Explain that BMR is an estimate of resting
energy needs, not a calorie target by itself. - Explain how activity and
goals influence estimated targets. - Make manual overrides
understandable and reversible. - Avoid presenting targets with
unjustified precision. - Do not make the user feel that body weight is
the only measure of progress.

If the app does not collect a required input for a calculation, disclose
the assumption. Do not silently imply a personalized calculation is
exact.

------------------------------------------------------------------------

## 9. Onboarding

### Main objective

Make setup short, clear, and reassuring.

Preserve the existing onboarding flow and all inputs required by current
calculations.

Improve: - Show the user's progress through onboarding. - Explain why
each sensitive or personal input is requested. - Use plain language. -
Mark optional fields clearly. - Explain how estimates are generated. -
Explain where data is stored. - Make it easy to go back and edit an
answer. - Avoid asking for information that the app does not use.

Keep a demo option if it is useful for judging or demonstrations, but
clearly label it as demo data. Do not make demo data look like real user
data.

------------------------------------------------------------------------

## 10. Community health and wellbeing service navigation

If the repository contains a Services / Service Navigation page, treat
it as a meaningful part of the product rather than a decorative feature.

Each service listing should show, where verified: - Service/provider
name. - Service category. - Location and address. - Opening hours. -
Contact method. - Eligibility or target audience, if applicable. -
Services offered. - Booking or access instructions. - Official source or
website link. - Last-verified date, if available.

Content rules: - Do not invent clinics, providers, university services,
contact details, hours, or prices. - Clearly label demo entries. - If
information has not been verified, say so. - Do not claim that a service
is available, open, free, or bookable without evidence. - Make it clear
that MySihat helps users navigate services; it does not diagnose or
replace a professional.

If there is no working service navigation feature yet, do not create
fake listings. Instead, create a clearly labelled empty or planned state
and report what verified data is required to complete it.

------------------------------------------------------------------------

## 11. Content and microcopy guidelines

Use simple, supportive, non-judgmental language.

Prefer: - "You logged 2 of 3 planned sets." - "Your protein intake is
below today's estimated target." - "Consider a rest day or light
activity if you feel fatigued." - "This is an estimate based on the
information available."

Avoid: - "You failed." - "You are unhealthy." - "Your body is not ready"
when the app cannot establish that. - "Guaranteed recovery." - "This
exercise will prevent injury." - "AI diagnosis" or "medical-grade
analysis" unless the product has the appropriate validated capability
and authorization.

Every score, status, chart, and recommendation should answer: 1. What
does this mean? 2. What data is it based on? 3. What can the user do
next? 4. What are its limitations?

------------------------------------------------------------------------

## 12. Data, privacy, and technical behavior

The current implementation stores application data in browser
`localStorage`.

Preserve this behavior unless a backend migration is explicitly planned
and implemented safely.

The interface should: - Explain that data is stored locally in the
current browser/device if that remains true. - Warn users that
browser/device changes or clearing site data may affect saved
information. - Avoid claiming cloud synchronization, account backup, or
cross-device access unless implemented. - Keep demo reset clearly
separate from normal editing. - Confirm destructive reset actions. -
Handle missing, invalid, or partially completed data gracefully. - Avoid
losing user data during UI refactoring.

Do not expose personal user information in logs, URLs, or unnecessary UI
surfaces.

------------------------------------------------------------------------

## 13. Accessibility and interaction quality

Implement and test: - Keyboard navigation. - Visible focus states. -
Semantic headings and form labels. - Accessible names for icon-only
buttons. - Sufficient text/background contrast. - Error messages that
explain how to fix an issue. - Status indicators that do not rely on
color alone. - Reduced-motion support. - Accessible alternatives to the
3D visualization and charts. - Responsive input controls and touch
targets.

All visible buttons and interactive controls must work. Remove or
clearly disable controls that are not implemented.

------------------------------------------------------------------------

## 14. Suggested implementation priorities

### P0 --- Protect the existing product

-   Audit current features and data flow.
-   Establish a baseline build and test result.
-   Ensure no existing feature or stored data is lost.
-   Fix any critical runtime or navigation errors discovered during the
    audit.

### P1 --- High-impact product and UX improvements

1.  Redesign Overview hierarchy around today's status and one next
    action.
2.  Clarify the limitations and inputs of the wellbeing/readiness
    indicator.
3.  Improve 3D recovery visualization legend, explanation, and mobile
    interaction.
4.  Improve exercise logging hierarchy, previous-set visibility, and
    workout progress.
5.  Improve food page hierarchy and nutrition estimate transparency.
6.  Improve beginner education and contextual explanations.
7.  Make service navigation trustworthy and evidence-based, if present.

### P2 --- Visual consistency and responsive quality

1.  Apply the visual design system consistently.
2.  Improve navigation and page transitions.
3.  Refine empty, loading, error, success, and disabled states.
4.  Improve mobile and tablet layouts.
5.  Improve accessibility and interaction feedback.
6.  Refine weekly consistency/streak display without penalizing rest
    days.

### P3 --- Documentation and polish

1.  Update README to match the actual repository structure and current
    features.
2.  Document setup, build, and test commands.
3.  Document calculation assumptions and data sources.
4.  Label demo-only functionality honestly.
5.  Remove unused code and dependencies only after confirming they are
    not required.

------------------------------------------------------------------------

## 15. Acceptance criteria

The work is complete only when all applicable criteria below are met.

### Functionality

-   [ ] Onboarding can be completed and edited.
-   [ ] Overview loads with real app state and no broken links.
-   [ ] 3D body visualization still renders and communicates its
    meaning.
-   [ ] Exercise selection and swapping still work.
-   [ ] Workout sets, reps, and weight can still be logged.
-   [ ] Previous-set references still appear where applicable.
-   [ ] Rest timer works correctly.
-   [ ] Workout completion and progress still update correctly.
-   [ ] Food entries can be added, edited/portioned, duplicated, and
    deleted.
-   [ ] Nutrition totals and indicators still calculate.
-   [ ] Profile targets, overrides, check-ins, and streak data still
    work.
-   [ ] Local persistence still works after refresh.
-   [ ] Demo/reset flows work and destructive actions are clear.
-   [ ] Service navigation contains no fabricated real-world
    information.

### Visual and UX

-   [ ] The app has a consistent visual design system.
-   [ ] The Overview page communicates status and next action quickly.
-   [ ] Important information has a clear visual hierarchy.
-   [ ] Mobile layouts have no horizontal overflow.
-   [ ] Buttons and inputs are easy to use on touch screens.
-   [ ] Empty, loading, error, success, and disabled states are
    designed.
-   [ ] Color is not the only way information is communicated.
-   [ ] The 3D model has a usable alternative explanation/list.

### Trust and safety

-   [ ] Estimated nutrition values are labelled as estimates.
-   [ ] Readiness/recovery indicators are not described as medical
    assessments.
-   [ ] BMI/BMR/targets are explained as estimates.
-   [ ] Pain-related language does not encourage users to push through
    pain.
-   [ ] Demo data and demo-only features are clearly identified.
-   [ ] Local storage behavior is explained accurately.
-   [ ] No fake AI, medical, barcode database, or service-provider
    capability is claimed.

### Engineering

-   [ ] Production build succeeds.
-   [ ] Existing tests pass, or failures are documented and resolved
    where possible.
-   [ ] No new console errors or broken imports remain.
-   [ ] No dead buttons or nonfunctional interactive controls remain.
-   [ ] README and project instructions match the implemented
    application.

------------------------------------------------------------------------

## 16. Final instruction to Google AI Studio

Work directly from the existing MySihat repository. Do not rebuild the
project from scratch unless the current architecture makes that
unavoidable.

First, inspect the code and map each existing feature to its current
implementation. Then implement the improvements in priority order.

**The most important outcome is not adding the largest number of
features. It is making the existing product feel coherent, trustworthy,
beginner-friendly, and easy to use.**

You are allowed to change the visual format, component structure,
layout, and file organization. You are not allowed to casually remove
working functionality or silently alter calculations and data behavior.

When a requested improvement depends on unavailable or unverified data,
implement an honest, clearly labelled state and report exactly what
information is needed rather than fabricating it.

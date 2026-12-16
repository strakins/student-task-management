# Strakins Student Task Manager

A responsive, browser-based task management application built with
**HTML, CSS and vanilla JavaScript**. It helps students create,
organise, update and monitor academic and personal tasks through a
dashboard and a searchable task list.

The application is designed as a lightweight front-end project. Task
records are saved in the browser with the Web Storage API
(`localStorage`), so they remain available after a page refresh in the
same browser.

------------------------------------------------------------------------

## 1. Project goals

The main goal is to provide students with a straightforward way to:

1.  Record assignments, projects, examinations and personal activities.
2.  Set due dates and priorities for each task.
3.  Review task progress from a dashboard.
4.  Find tasks quickly using search and filters.
5.  Edit task details when plans or requirements change.
6.  Keep task information between visits without needing a server or
    database.

The application separates these activities into three views:
**Dashboard**, **Add Task** and **See All Tasks**.

## 2. Technologies used

  -----------------------------------------------------------------------
  Technology                          Purpose
  ----------------------------------- -----------------------------------
  HTML5                               Defines the navigation, page
                                      sections, task form, dashboard and
                                      task-list elements.

  CSS3                                Provides the visual design, layout,
                                      task cards and responsive
                                      behaviour.

  Vanilla JavaScript                  Controls navigation, form
                                      validation, creating and updating
                                      tasks, rendering, searching,
                                      filtering and task status changes.

  `localStorage`                      Saves task data in the user's
                                      browser so it can be loaded again
                                      after a refresh.
  -----------------------------------------------------------------------

No front-end framework or build process is required for the basic
version.

## 3. Project structure

``` text
student-task-manager/
├── index.html
├── style.css
├── index.js
└── README.md
```

-   **`index.html`** -- contains the page structure and the elements
    JavaScript interacts with.
-   **`style.css`** -- contains the appearance and responsive layouts
    for desktop, tablet and mobile.
-   **`index.js`** -- contains the application logic and connects user
    actions to the interface and browser storage.
-   **`README.md`** -- explains the project, its functionality and how
    the main operations work.

The names above are the suggested structure. If the actual files use
different names or directories, the paths in the HTML should match them.

------------------------------------------------------------------------

## 4. Application layout and navigation

The application is organised into three main views:

### Dashboard

The dashboard provides a summary of the student's task activity. It
displays:

-   Total tasks
-   Pending tasks
-   Completed tasks
-   Overdue tasks
-   Recently added tasks
-   Counts for each task category

The dashboard is a summary of the saved task records. JavaScript reads
the task collection, calculates the relevant totals and updates the
corresponding HTML elements.

### Add Task

The Add Task view contains the form used to create a new task or load an
existing task for editing.

### See All Tasks

This view displays the task collection and provides search and filter
controls for locating particular tasks.

### How navigation works in JavaScript

Each navigation link has a `data-view` attribute, while each page
section has a matching view identifier. The JavaScript navigation
handler:

1.  Listens for a click on a navigation link.
2.  Reads the link's `data-view` value.
3.  Prevents the browser from following the link's default destination.
4.  Hides the other sections.
5.  Shows the section whose identifier matches the selected view.
6.  Updates the active navigation styling.

This allows the user to move between the three sections without loading
a separate HTML page.

------------------------------------------------------------------------

## 5. Task data and fields

Each task is represented as a JavaScript object. The form captures the
following information:

  -----------------------------------------------------------------------
  Field                   HTML element / ID       Purpose
  ----------------------- ----------------------- -----------------------
  Task ID                 `#task-id`              Identifies a saved
                                                  task, especially when
                                                  editing it.

  Title                   `#task-title`           Short name describing
                                                  the task.

  Description             `#task-description`     Additional information
                                                  about what needs to be
                                                  done.

  Course                  `#task-course`          Course or subject
                                                  associated with the
                                                  task.

  Due date                `#task-due`             Date by which the task
                                                  should be completed.

  Priority                `#task-priority`        Low, Medium or High.

  Category                `#task-category`        Assignments, Projects,
                                                  Examinations or
                                                  Personal activities.
  -----------------------------------------------------------------------

The application also needs a progress/status value for each task so it
can distinguish pending work from completed work. A unique task ID makes
it possible to identify and update one record without replacing
unrelated tasks.

A representative task object has this shape:

``` js
{
  id: "unique-task-id",
  title: "Complete research assignment",
  description: "Prepare and submit the research report.",
  course: "Introduction to Computing",
  dueDate: "2026-12-20",
  priority: "High",
  category: "Assignments",
  completed: false
}
```

This is an illustrative example of the data structure. The exact
ID-generation method and property names should match the implementation
in `index.js`.

------------------------------------------------------------------------

## 6. How JavaScript manages tasks

The central idea is that JavaScript manages a collection of task
objects. When a user creates, edits, completes or searches for a task,
JavaScript changes or reads that collection and then refreshes the
relevant parts of the page.

### 6.1 Loading saved tasks

When the application starts, JavaScript checks browser storage for
previously saved task data.

The loading process is:

1.  Read the task data stored under the application's `localStorage`
    key.
2.  If saved data exists, convert the JSON text back into a JavaScript
    array using `JSON.parse()`.
3.  If no data exists, start with an empty task array.
4.  Render the task list and update the dashboard using the loaded
    array.

A common pattern for this operation is:

``` js
const savedTasks = localStorage.getItem("tasks");
const tasks = savedTasks ? JSON.parse(savedTasks) : [];
```

The storage key shown here is an example; use the exact key defined in
the project code.

### 6.2 Adding a new task

The Add Task form is connected to a JavaScript `submit` event listener.
This means the task is processed by the application when the user
submits the form, rather than being sent to a server.

The add-task workflow is:

1.  JavaScript listens for the form's `submit` event.
2.  `event.preventDefault()` prevents the browser from reloading the
    page.
3.  The script reads the values entered in the title, description,
    course, due date, priority and category fields.
4.  The values are validated before a task is saved.
5.  JavaScript checks whether the hidden task ID field is empty. An
    empty ID indicates that the form is being used to create a new task.
6.  A new task object is created with a unique identifier and an initial
    pending status.
7.  The new object is added to the task array.
8.  The updated array is saved to `localStorage`.
9.  The form is reset and the task list and dashboard are re-rendered so
    the new task appears in the interface.

The key distinction is that a new task is **added to the collection**;
existing task records are not supposed to be overwritten when a new task
is submitted.

### 6.3 Validating task details

The form uses `novalidate`, allowing the JavaScript code to control
validation and display a message in the form's error area
(`#form-error`).

Validation should check that:

-   A task title has been entered.
-   Required task details are present.
-   The due date is a valid calendar date.
-   The selected priority is one of the available values.
-   The selected category is one of the available categories.

If validation fails, the script displays a helpful error message and
stops the save operation. If validation succeeds, the script continues
with either the add or edit workflow.

**Date handling:** Date input values normally use the `YYYY-MM-DD`
format. Parsing this string directly with `new Date("YYYY-MM-DD")` can
lead to timezone-related date shifts. A safer approach is to split the
year, month and day and construct a local date, while checking that the
resulting date is valid. Comparing consistently formatted date strings
can also be useful for calendar-date comparisons.

### 6.4 Editing an existing task

Editing allows the user to change a task that has already been saved
without creating a duplicate.

The hidden field `#task-id` is important to this process. It stores the
identifier of the task currently being edited.

The edit workflow is:

1.  The user selects the Edit control on a task.
2.  JavaScript identifies the selected task using its unique ID.
3.  The script changes the application to the Add Task view.
4.  The existing task values are placed into their corresponding form
    fields.
5.  The selected task's ID is placed in `#task-id`.
6.  The submit button can display an editing label, such as **Update
    Task**, to make the current operation clear.
7.  When the user submits the form, JavaScript reads the hidden ID and
    recognises that this is an edit rather than a new task.

This approach reuses the same form for both creating and editing tasks,
avoiding the need for a second form.

### 6.5 Updating a task

Updating is the save operation that follows editing. It is different
from adding because the existing record must be found and changed.

The update workflow is:

1.  JavaScript validates the edited form values.
2.  It reads the task ID from `#task-id`.
3.  It searches the task array for the object with that ID.
4.  It updates that object's editable fields with the new form values.
5.  It preserves other task information that should not be changed by
    the form, such as the task's completion status, unless the
    application explicitly allows that field to be edited here.
6.  It saves the updated task array to `localStorage`.
7.  It clears the form's edit state and restores the normal **Add Task**
    form presentation.
8.  It re-renders the task list and dashboard so the updated information
    is displayed.

The essential difference is:

-   **Add:** create a new object and insert it into the task array.
-   **Edit:** load an existing object's values into the form.
-   **Update:** find that existing object by ID and change its values.

The task ID is what allows JavaScript to update the correct task rather
than accidentally creating another one.

### 6.6 Cancelling an edit

The Cancel control allows the user to leave the edit operation without
saving the changes currently in the form.

A complete cancel/reset operation should:

-   Clear the form fields.
-   Clear the hidden task ID.
-   Remove any validation message.
-   Restore the normal Add Task button label.
-   Return to the appropriate view.

Because the form changes are not written to `localStorage` until
submission, cancelling before saving leaves the previously stored task
unchanged.

### 6.7 Saving tasks to `localStorage`

After a successful add or update, JavaScript serialises the task array
into JSON and saves it in browser storage.

The common operation is:

``` js
localStorage.setItem("tasks", JSON.stringify(tasks));
```

When the page is opened again, the application reads the saved JSON and
reconstructs the task array. This is why tasks can remain visible after
refreshing the page.

`localStorage` is local to the browser profile on the current device. It
is not a cloud database and does not synchronise tasks across devices.

### 6.8 Completing a task

The task status is used to distinguish completed work from pending work.
When the user activates the completion control, JavaScript identifies
the task by ID, changes its completion status, saves the updated task
collection and re-renders the interface.

The dashboard then recalculates the pending and completed totals. A
completed task should not continue to be counted as pending or overdue.

### 6.9 Rendering the task list

Rendering means taking the task data in JavaScript and displaying it as
HTML.

After loading or changing tasks, the rendering function should:

1.  Clear the previous task-list content.
2.  Check whether there are any tasks to display.
3.  Create the task card or row for each applicable task.
4.  Display the title, description, course, due date, priority, category
    and status.
5.  Include the available task actions, such as Edit and Complete.
6.  Display the empty-state message when there are no matching tasks.

The task-list container is `#task-list`; the empty-state element is
`#tasks-empty`.

Re-rendering after a data change keeps the visible interface consistent
with the saved task collection.

------------------------------------------------------------------------

## 7. Dashboard calculations

The dashboard is generated from the task collection rather than being a
separate store of task information.

The JavaScript logic counts tasks and updates these elements:

  -----------------------------------------------------------------------
  Dashboard item          Element ID              Calculation
  ----------------------- ----------------------- -----------------------
  Total tasks             `#stat-total`           Number of saved tasks.

  Pending tasks           `#stat-pending`         Tasks that have not
                                                  been completed and are
                                                  not overdue, depending
                                                  on the application's
                                                  status rules.

  Completed tasks         `#stat-completed`       Tasks marked as
                                                  completed.

  Overdue tasks           `#stat-overdue`         Incomplete tasks whose
                                                  due dates have passed.
  -----------------------------------------------------------------------

The recent-task section uses `#recent-list` and `#recent-empty`. It
displays a limited selection of the latest tasks and shows an empty
message when there are none.

Category totals are updated through elements with the `.category-count`
class. Each category counter uses a `data-category` attribute to
identify which category it represents.

For reliable results, dashboard calculations should be run after tasks
are loaded and after any operation that changes task data.

------------------------------------------------------------------------

## 8. Search and filtering

The See All Tasks view contains search and filter controls:

  -----------------------------------------------------------------------
  Control                 Element ID              Purpose
  ----------------------- ----------------------- -----------------------
  Search                  `#search-input`         Finds tasks using text
                                                  entered by the user.

  Status filter           `#filter-status`        Filters by all,
                                                  pending, completed or
                                                  overdue status.

  Priority filter         `#filter-priority`      Filters by Low, Medium
                                                  or High priority.

  Category filter         `#filter-category`      Filters by task
                                                  category.

  Clear filters           `#clear-filters`        Resets the search and
                                                  filter controls.

  Result count            `#result-count`         Shows how many tasks
                                                  match the current
                                                  criteria.
  -----------------------------------------------------------------------

JavaScript reads the current search text and filter selections, then
checks each task against the selected conditions. Only matching tasks
are passed to the task-list rendering process.

The filters should work together. For example, a user should be able to
search for a task title while also selecting a priority and category.
The Clear Filters control resets the controls and displays the
unfiltered task collection again.

------------------------------------------------------------------------

## 9. How overdue tasks are determined

A task is overdue when:

-   It has not been completed; and
-   Its due date is earlier than the current calendar date.

A completed task should not be counted as overdue even if its due date
is in the past.

Date comparisons should use a consistent local-calendar-date approach.
This avoids treating a task as overdue too early or too late because of
UTC timezone conversion.

------------------------------------------------------------------------

## 10. Responsive design

The CSS is designed to make the application usable at different viewport
widths.

### Desktop

-   Summary cards can display in multiple columns.
-   Dashboard panels can sit side by side.
-   Search and filter controls can share a row.
-   Form fields can appear in paired columns.

### Tablet

-   Summary cards reduce to fewer columns.
-   Dashboard panels can stack.
-   Search and filter controls wrap into additional rows.
-   Spacing is adjusted to suit the available width.

### Mobile

-   Navigation and page content fit narrow screens.
-   Summary cards and dashboard panels use a compact layout.
-   Form fields stack vertically.
-   Search and filter controls use the available width.
-   Task text can wrap instead of forcing horizontal overflow.

The page uses flexible widths, Grid/Flexbox and responsive breakpoints
rather than relying on a fixed page height or fixed-width content. The
document can therefore grow as more tasks are displayed.

------------------------------------------------------------------------

## 11. Running the project

The basic application does not require a package installation or
compilation step.

1.  Keep `index.html`, `style.css` and `index.js` in the project
    directory.
2.  Confirm that `index.html` references the correct CSS and JavaScript
    paths.
3.  Open `index.html` in a modern browser, or use a local development
    server.
4.  Add a sample task.
5.  Confirm that it appears in the All Tasks view and dashboard.
6.  Edit the task and submit the changes.
7.  Refresh the browser and confirm that the saved task remains.

------------------------------------------------------------------------

## 12. Testing checklist

### Navigation and layout

-   [ ] Dashboard, Add Task and See All Tasks navigation works.
-   [ ] The active navigation item is visually identified.
-   [ ] The layout works at desktop, tablet and mobile widths.
-   [ ] Long task titles and descriptions wrap without breaking the
    page.

### Adding tasks

-   [ ] A valid task can be submitted.
-   [ ] A new task receives a unique ID.
-   [ ] Empty or invalid required fields show a validation message.
-   [ ] The form resets after a successful save.
-   [ ] The new task appears in the task list and dashboard.

### Editing and updating tasks

-   [ ] Selecting Edit loads the correct task into the form.
-   [ ] The hidden task ID is populated while editing.
-   [ ] The form shows that it is in update mode.
-   [ ] Submitting changes updates the existing task rather than
    creating a duplicate.
-   [ ] The task's ID remains unchanged after an update.
-   [ ] The updated values appear in the task list and dashboard.
-   [ ] Cancelling an edit does not save the unsent changes.

### Task status and dates

-   [ ] A task can be marked completed.
-   [ ] Dashboard totals change when task status changes.
-   [ ] An incomplete task with a past due date is identified as
    overdue.
-   [ ] A completed task is not counted as overdue.
-   [ ] Date handling is correct across the local timezone.

### Search, filters and persistence

-   [ ] Search returns matching tasks.
-   [ ] Status, priority and category filters work.
-   [ ] Multiple filters can be used together.
-   [ ] Clear Filters resets all controls.
-   [ ] The result count matches the displayed tasks.
-   [ ] Tasks remain after a browser refresh.

------------------------------------------------------------------------

## 13. Current scope and limitations

The current project is a front-end application using browser storage.

It does not currently provide:

-   User registration or authentication.
-   A shared database or cloud synchronisation.
-   Automatic sharing of tasks between users.
-   Cross-device task access.
-   Guaranteed backup or recovery if browser storage is cleared.
-   Server-side reminders or notifications.

These features would require additional development, such as a backend
API, database, authentication and a synchronisation strategy.

## 14. Recommended future enhancements

Potential improvements include:

1.  **Cloud storage and accounts:** allow students to sign in and access
    their tasks on different devices.
2.  **Task reminders:** notify students about approaching due dates.
3.  **Calendar view:** show tasks by day, week or month.
4.  **Task sorting:** sort by due date, priority, category or date
    created.
5.  **Data backup:** export and import tasks as JSON or CSV.
6.  **Accessibility:** improve keyboard navigation, labels, focus states
    and screen-reader support.
7.  **Automated tests:** test form validation, date calculations, task
    updates, filters and storage behaviour.

------------------------------------------------------------------------

## 15. Summary of the main task workflow

``` text
Application starts
       |
       v
Load tasks from localStorage
       |
       v
Render dashboard and task list
       |
       v
User opens Add Task
       |
       v
Enter task details and submit
       |
       v
Validate form values
       |
       +------ Invalid ------> Show error message
       |
       v
Is a task ID present?
       |
       +------ No -----------> Create a new task object
       |                         |
       |                         v
       |                      Add object to task array
       |
       +------ Yes ----------> Find existing task by ID
                                 |
                                 v
                              Update its fields
       |
       v
Save task array to localStorage
       |
       v
Refresh task list and dashboard
```

**In short:** HTML provides the structure, CSS makes the interface
responsive, JavaScript controls the task-management operations, and
`localStorage` preserves task data in the browser.

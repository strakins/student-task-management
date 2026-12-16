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


### Add Task

The Add Task view contains the form used to create a new task or load an
existing task for editing.

### See All Tasks

This view displays the task collection and provides search and filter
controls for locating particular tasks.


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

1.  The user selects the Edit control on a task in All Tasks Page.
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


# CSE_310

# Study Group Matcher

## Team Members

- Ashley Bradshaw
- Emily Titus
- Honami Gonda
- Mark Whitman

## Software Description

As a team, we wanted to create a site or web app that is a study matcher that will help people or students to find a study group so they can study together. Ideas of features that we may want to include is:

- [ ] User accounts and profiles
- [ ] Course and avalability data
- [ ] Matching logic based on schedules, courses, and preferences
- [ ] Search, filters, and group creation
- [ ] Messaging or contact requests
- [ ] database design and validation

This software builds a user profile and then creates study groups based on department, course, and time available.

## Architecture

To develop this software, we will be using the python programming language to host the server and connect to supabase. We will use HTML and a web app for our frameworks. Then, for our data storage, we will be using supabase. Finally, the development tool that we will use is Visual Studio Code (aka VS Code).

## Software Features

- [ ] User accounts and / or profiles
- [ ] Ability to create and join groups
- [ ] Schedule
- [ ] Notifications
- [ ] A "my groups" page to see what groups you're a part of
- [ ] database design and validation
- [ ] Availability data on the groups
- [ ] contact and messages to interact with other people in the groups you're a part of
- [ ] contact requests
- [ ] Search bar and search filters to find tailored groups to what you're looking for

## Team Communication

As a team, we all agreed and decided on having a group chat over text message for us all to communicate with eachother.

## Team Responsibility

| Responsibility                 | Team Member(s) |
| ------------------------------ | -------------- |
| Conduct Meetings               | Honami         |
| Maintain Team Assignment List  | Honami         |
| Ensure GitHub is Functional    | Ashley         |
| Maintain Documentation         | Emily          |
| Create & Display Presentations | Mark and Emily |
| Submit Team Assignments        | Mark           |

## Reflections

What the team Learned?:

- Learning new technology
- Connecting web pages, a Python server, and a database
- Teamwork with Git: branches, pull requests, fixing conflicts
- Planning and sharing work in two-week sprints

What can be Improved?:

- Login flow for new users
- Log out button
- More tests
- Use GitHub Projects better: smaller tasks, clearer progress

Future Plans for this Project?:

- Messaging between members
- Join requests and notifications
- Group details (place, time, size limit)
- Recommendations for all classes


## Steps to run this code

1. To start the backend in the terminal run cd C:\dev\CSE_310
   py -m uvicorn app.main:app --reload
2. To start the frontend in command prompt run cd C:\dev\CSE_310
   py -m http.server 5500
3. Open the website at http://127.0.0.1:5500/index.html
4. If any of the links are broken here are some additional links
   Login: http://127.0.0.1:5500/login.html
   Signup: http://127.0.0.1:5500/signup.html
   API docs: http://127.0.0.1:8000/docs

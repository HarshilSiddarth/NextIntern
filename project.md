Project Report: NextIntern

1. Introduction

NextIntern is a web-based internship management system designed to connect students with companies offering internship opportunities. The platform allows students to explore internships, apply for them, and track their application status, while companies can post internships, view applicants, and select suitable candidates.

2. Objectives

To build a centralized system for internship management

To enable students to track applications and eligibility

To help companies manage hiring efficiently

To demonstrate core DBMS concepts such as normalization, relationships, and transactions

3. Tech Stack

Backend

Python with FastAPI

RESTful API architecture

Frontend

React.js

Component-based UI design

Database

PostgreSQL

Relational database with strong integrity constraints

4. System Users

4.1 Students

Register/Login

View internships

Apply for internships

Track application status

View recommended internships based on CGPA


4.2 Companies

Register/Login

Post internship opportunities

View applicants

Accept or reject applications

5. Functional Requirements

Student Features

View companies hiring

View internship details (role, duration, stipend, CGPA requirement)

Apply for internships

Track application status (Applied / Selected / Rejected)

View application history

Get recommendations based on CGPA

Company Features

Add internship listings

View number of applicants

Review student profiles

Accept or reject applications

6. Database Design

Tables:

Student

Company

Internship

Application

Relationships:

One Company → Many Internships

One Student → Many Applications

One Internship → Many Applications

Key Concept:

The Application table acts as a bridge between Student and Internship, enabling many-to-many relationships.

7. Key Functional Modules

7.1 Internship Management

Companies can post internships with details like role, duration, stipend, and minimum CGPA.

7.2 Application Tracking

Each application is stored with a status that can be updated by the company.

7.3 Recommendation System

Internships are suggested to students based on CGPA eligibility.

7.4 Profile Dashboard

Students can view:

Total applications

Companies applied

Status breakdown

Application history

8. System Architecture

Frontend (React) → Backend (FastAPI) → Database (PostgreSQL)

React handles UI

FastAPI handles business logic and API

PostgreSQL stores and manages data

9. API Design (Sample)

Student APIs

GET /internships

POST /apply

GET /applications/{student_id}

GET /recommendations/{student_id}

Company APIs

POST /internship

GET /company/applicants/{company_id}

PUT /application/status

10. Key DBMS Concepts Used

Normalization (avoiding redundancy)

Primary and Foreign Keys

Joins for relational queries

Constraints (UNIQUE, CHECK)

Transactions for data consistency

11. Advantages of the System

Efficient internship tracking

Real-time updates between users

Smart filtering using CGPA

Scalable and modular design

12. Future Enhancements

Authentication using JWT

Email notifications

Resume upload feature

Advanced filtering (branch, stipend)

Admin dashboard

13. Conclusion

NextIntern is a robust DBMS-based application that demonstrates real-world use of relational databases. It integrates backend, frontend, and database technologies to provide a seamless experience for both students and companies.

14. Demo Flow (For Presentation)

Student logs in and applies for internship

Application stored in database

Company logs in and views applicants

Company updates status (Selected/Rejected)

Student sees updated status in profile

This project showcases practical implementation of DBMS concepts along with modern web development technologies.
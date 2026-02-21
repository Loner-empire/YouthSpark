# Youth Spark Website

A professional portfolio-style website for Youth Spark - an organization dedicated to empowering young people through job opportunities, training programs, and community initiatives.

## Features

### Public Features
- **Homepage**: Mission statement, statistics, and call-to-action
- **Jobs Board**: Browse and filter available positions
- **Job Applications**: Apply online with CV and document uploads
- **Portfolio/Showcase**: View completed projects and initiatives
- **Blog**: Articles on youth empowerment, compliance, and outreach
- **Contact Form**: Get in touch with the organization

### Admin Features
- **Dashboard**: Overview with statistics and recent applications
- **Job Management**: Create, edit, and delete job postings
- **Application Management**: Review and update application statuses
- **Blog Management**: Publish and manage blog posts
- **Message Management**: View and respond to contact form submissions

## Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **JWT** authentication
- **Multer** for file uploads
- **Nodemailer** for email notifications

### Frontend
- **React** with Vite
- **React Router** for navigation
- **Axios** for API requests
- **CSS3** with custom properties

## Installation

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your database credentials and email settings.

5. Set up the database:
   ```bash
   # Create the database in PostgreSQL
   createdb youth_spark
   
   # Run the schema (fresh install)
   psql youth_spark < database/schema.sql
   
   # If you already had the database, run the migration instead for new features (comments, video_url):
   # psql youth_spark < database/migrations/001_blog_comments_and_video.sql
   ```

6. Start the server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```bash
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Default Admin Credentials

- **Username**: admin
- **Password**: admin123

**Important**: Change the default password in production by updating the password hash in the database.

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify token

### Jobs
- `GET /api/jobs` - Get all active jobs (public)
- `GET /api/jobs/all` - Get all jobs (admin)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (admin)
- `PUT /api/jobs/:id` - Update job (admin)
- `DELETE /api/jobs/:id` - Delete job (admin)

### Applications
- `POST /api/applications` - Submit application (public)
- `GET /api/applications` - Get all applications (admin)
- `GET /api/applications/:id` - Get single application (admin)
- `PUT /api/applications/:id/status` - Update status (admin)
- `POST /api/applications/check-status` - Check application status (public)

### Blog
- `GET /api/blog` - Get published posts (public)
- `GET /api/blog/all` - Get all posts (admin)
- `GET /api/blog/slug/:slug` - Get post by slug (public)
- `GET /api/blog/:id` - Get post by ID (admin)
- `POST /api/blog` - Create post (admin)
- `PUT /api/blog/:id` - Update post (admin)
- `DELETE /api/blog/:id` - Delete post (admin)
- `GET /api/blog/categories/all` - Get categories
- `GET /api/blog/portfolio/items` - Get portfolio items

### Blog Comments
- `GET /api/blog/:id/comments` - Get approved comments for a post (public)
- `POST /api/blog/:id/comments` - Add comment (public; moderated)
- `GET /api/blog/comments/all` - Get all comments (admin)
- `PUT /api/blog/comments/:id` - Approve/unapprove comment (admin)
- `DELETE /api/blog/comments/:id` - Delete comment (admin)

### Contact
- `POST /api/contact` - Submit contact form (public)
- `GET /api/contact` - Get all messages (admin)
- `PUT /api/contact/:id/read` - Mark as read (admin)
- `DELETE /api/contact/:id` - Delete message (admin)

## Admin Guide

### How to post a job

1. Log in at **/admin/login** with your admin credentials.
2. Click **Jobs** in the sidebar.
3. Click **Add Job**.
4. Fill in:
   - **Title**, **Description**, **Requirements**, **Benefits**
   - **Location**, **Job type** (e.g. Full-time), **Salary range** (optional)
   - **Active**: leave checked so the job appears on the public jobs board.
5. Save. The job will appear on the public **Jobs** page; applicants can apply from there.

### How to manage applications

1. Log in and go to **Applications** in the sidebar.
2. You’ll see all applications with applicant name, email, job, and **status** (e.g. Pending, Reviewing, Shortlisted, Rejected, Hired).
3. Click an application to view full details (CV, cover letter, documents).
4. Change **status** as you review. When you update the status, the applicant receives an email notification.
5. Use **Notes** for internal comments (not visible to the applicant).
6. Applicants can check their status at **/application-status** using their email and application ID.

### How to publish a blog post

1. Log in and go to **Blog Posts** in the sidebar.
2. Click **Add Post**.
3. Fill in:
   - **Title** and **Slug** (URL-friendly, e.g. `my-article`; must be unique).
   - **Content** (full text), **Excerpt** (optional short summary).
   - **Featured image** URL (optional), **Video URL** (optional, for embed).
   - **Category** and **Tags** (e.g. Youth Empowerment, Compliance).
   - **Author** (optional).
   - **Published**: check to make the post visible on the blog; leave unchecked for draft.
4. Save. Published posts appear on **Blog** and in **Portfolio** if the category is Training, Media, or Campaigns and a featured image is set.
5. To moderate **comments**: go to **Comments** in the sidebar. Approve or delete comments; approved comments show on the post.

## File Upload

The application supports uploading:
- CV/Resume (PDF, DOC, DOCX)
- Certificates (PDF, DOC, DOCX, JPG, PNG)
- Additional documents (PDF, DOC, DOCX, JPG, PNG)

Maximum file size: 5MB per file

Uploaded files are stored in the `backend/uploads/` directory.

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- File type and size validation
- CORS configuration
- Input validation with express-validator
- Honeypot on contact and application forms to reduce bot submissions
- Optional: add reCAPTCHA (e.g. v2/v3) in production for stronger bot protection

## Production Deployment

1. Set up environment variables for production
2. Configure SSL certificate
3. Set up a process manager (PM2) for the backend
4. Build the frontend for production:
   ```bash
   cd frontend
   npm run build
   ```
5. Serve the built files using a web server (nginx, Apache)

## License

This project is proprietary software for Youth Spark organization.

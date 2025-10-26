# Microblog Platform

A modern microblogging platform built with Java Spring Boot backend and simple HTML/CSS/JavaScript frontend.

## Features

- User registration and authentication
- Create and delete posts
- Comment on posts
- Real-time feed of all posts
- Modern, responsive UI
- RESTful API architecture

## Technologies Used

### Backend
- Java 17
- Spring Boot 3.2.0
- Spring Data JPA
- H2 In-Memory Database
- Maven

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript
- Responsive Design

## Project Structure

```
microblogplatform/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/microblog/
│   │   │   │       ├── model/          # Data models (User, Post, Comment)
│   │   │   │       ├── repository/     # JPA repositories
│   │   │   │       ├── service/        # Business logic
│   │   │   │       ├── controller/     # REST controllers & CORS config
│   │   │   │       └── MicroblogPlatformApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
├── frontend/
│   ├── index.html      # Main HTML with routing sections
│   ├── styles.css      # Modern CSS with hero section and responsive design
│   └── script.js       # JavaScript with routing and API calls
└── README.md
```

## Frontend Architecture

The frontend uses a simple routing system with different sections:
- **Home Route**: Hero section with welcome message
- **Posts Route**: Browse and create posts
- **Login Route**: User authentication
- **Register Route**: User registration

Navigation is handled through a sticky navbar that adapts based on authentication state.

## Getting Started

### Prerequisites

- Java JDK 17 or higher
- Maven 3.6+
- A modern web browser

### Running the Application

#### 1. Start the Backend Server

Navigate to the backend directory and run:

```bash
cd backend
mvn spring-boot:run
```

The backend server will start on `http://localhost:8080`

You can access the H2 database console at: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:microblogdb`
- Username: `sa`
- Password: (leave empty)

#### 2. Start the Frontend

You can serve the frontend using any static file server. Here are a few options:

**Option 1: Using Python's SimpleHTTPServer**
```bash
cd frontend
python -m http.server 5500
```

**Option 2: Using Node.js http-server**
```bash
cd microblogplatform
npx http-server frontend -p 5500
```

**Option 3: Using VS Code Live Server extension**
- Install the "Live Server" extension in VS Code
- Right-click on `index.html` and select "Open with Live Server"

The frontend will be available at `http://localhost:5500`

#### 3. Testing the Application

1. Open your browser and go to `http://localhost:5500`
2. You'll see the hero section on the home page
3. Navigate to "Register" to create an account
4. After registration, you'll be redirected to the posts page
5. You can now create posts and interact with the platform

**Important**: Make sure the backend is running before attempting to register or login!

## API Endpoints

### Users
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login with username and password
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `GET /api/users/username/{username}` - Get user by username
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Posts
- `POST /api/posts` - Create a new post
- `GET /api/posts` - Get all posts (ordered by creation date)
- `GET /api/posts/{id}` - Get post by ID
- `GET /api/posts/user/{userId}` - Get all posts by a user
- `PUT /api/posts/{id}` - Update a post
- `DELETE /api/posts/{id}` - Delete a post

### Comments
- `POST /api/comments` - Create a new comment
- `GET /api/comments/post/{postId}` - Get all comments for a post
- `GET /api/comments/{id}` - Get comment by ID
- `PUT /api/comments/{id}` - Update a comment
- `DELETE /api/comments/{id}` - Delete a comment

## Usage

1. **Register**: Create a new account with username, email, and password
2. **Login**: Login with your credentials
3. **Create Posts**: Write and publish posts (max 1000 characters)
4. **View Posts**: Browse all posts in the feed
5. **Comment**: Add comments on any post
6. **Delete**: Delete your own posts

## Development

### Building the Project

```bash
cd backend
mvn clean install
```

### Running Tests

```bash
cd backend
mvn test
```

## Notes

- The backend uses an in-memory H2 database, so all data will be lost when the server stops
- For production, you should replace H2 with a persistent database like PostgreSQL or MySQL
- Current authentication is basic - for production, implement proper security with Spring Security and JWT tokens

## Troubleshooting

### "Failed to load posts" Error
- Make sure the backend server is running on port 8080
- Check the browser console for CORS errors
- Verify the API_BASE_URL in `frontend/script.js` matches your backend

### Registration/Login Issues
- The password field is marked as `WRITE_ONLY` for security - it can be set but not read in JSON responses
- If you see "not-null property references a null or transient value" error, check that:
  - You're sending the password in the request body
  - The backend server is running
  - There are no console errors in the backend logs

### Database Connection
- Access H2 Console at `http://localhost:8080/h2-console`
- Use connection details from `application.properties`

## Future Enhancements

- User profiles with bio and profile pictures
- Like/favorite functionality
- Post editing
- User following system
- Real-time notifications
- Search functionality
- Pagination for posts and comments


# Security implementation

- bcrypt cost 12
- JWT signed sessions in HttpOnly cookies and optional Bearer headers
- Secure cookies in production and restricted CORS credentials
- SameSite cookie policy
- Five-attempt, 15-minute account lockout
- Helmet security headers
- Mongo query sanitisation and HPP protection
- Zod server validation
- 1 MB JSON body limit
- 5 MB upload limit and content/MIME validation
- Object-level order/vendor filtering
- Public registration cannot create administrators
- Password-reset tokens are random and stored as hashes
- Cloudinary credentials remain server-side
- AI keys remain server-side
- Socket.io JWT authentication and user/role rooms
- CORS/CSRF origin protection
- Health check endpoint

Live external AI and Cloudinary verification remains pending until credentials are supplied locally.

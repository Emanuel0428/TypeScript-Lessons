// step 1: import the required libraries
import express, { Request, Response, NextFunction } from "express";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import session from "express-session";
import bcrypt from "bcryptjs";

// step 2: create the express app
const app = express();

// step 3: use middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// step 4: configure session
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// step 5: initialize passport
app.use(passport.initialize());
app.use(passport.session());

// step 6: define user interface and mock database
interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
  googleId?: string;
  provider: 'local' | 'google';
}

const users: User[] = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    password: bcrypt.hashSync('password123', 10),
    provider: 'local'
  }
];

// step 7: passport local strategy
passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email: string, password: string, done) => {
    try {
      const user = users.find(u => u.email === email && u.provider === 'local');
      if (!user) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password!);
      if (!isValidPassword) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// step 8: passport google strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || 'your-google-client-id',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret',
  callbackURL: '/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
  // Check if user already exists
  let user = users.find(u => u.googleId === profile.id);
  
  if (!user) {
    // Create new user
    user = {
      id: users.length + 1,
      username: profile.displayName || 'Google User',
      email: profile.emails?.[0]?.value || '',
      googleId: profile.id,
      provider: 'google'
    };
    users.push(user);
  }
  
  return done(null, user);
}));

// step 9: serialize/deserialize user
passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser((id: number, done) => {
  const user = users.find(u => u.id === id);
  done(null, user);
});

// step 10: authentication middleware
const ensureAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: '🔒 Authentication required' });
};

// step 11: routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: '🔐 Authentication with Passport.js',
    user: req.user || null,
    authenticated: req.isAuthenticated(),
    endpoints: {
      'POST /auth/register': 'Register new user',
      'POST /auth/login': 'Local login',
      'GET /auth/google': 'Google OAuth login',
      'POST /auth/logout': 'Logout',
      'GET /profile': 'Protected profile (requires auth)'
    }
  });
});

// step 12: local authentication routes
app.post('/auth/register', async (req: Request, res: Response) => {
  const { username, email, password } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  // Check if user already exists
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  // Create new user
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser: User = {
    id: users.length + 1,
    username,
    email,
    password: hashedPassword,
    provider: 'local'
  };
  
  users.push(newUser);
  
  res.status(201).json({
    message: '✅ User registered successfully',
    user: { id: newUser.id, username: newUser.username, email: newUser.email }
  });
});

app.post('/auth/login', passport.authenticate('local'), (req: Request, res: Response) => {
  res.json({
    message: '✅ Login successful',
    user: req.user
  });
});

// step 13: google oauth routes
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/failure' }),
  (req: Request, res: Response) => {
    res.json({
      message: '✅ Google authentication successful',
      user: req.user
    });
  }
);

app.get('/auth/failure', (req: Request, res: Response) => {
  res.status(401).json({ error: '❌ Authentication failed' });
});

// step 14: logout route
app.post('/auth/logout', (req: Request, res: Response) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: '👋 Logged out successfully' });
  });
});

// step 15: protected routes
app.get('/profile', ensureAuthenticated, (req: Request, res: Response) => {
  res.json({
    message: '🔐 Protected profile data',
    user: req.user,
    sessionInfo: {
      sessionID: req.sessionID,
      authenticated: req.isAuthenticated()
    }
  });
});

// step 16: start the server
app.listen(4000, () => {
  console.log('🚀 Passport.js server running at http://localhost:4000');
  console.log('🔐 Local login: POST /auth/login with email & password');
  console.log('🌐 Google OAuth: GET /auth/google');
});

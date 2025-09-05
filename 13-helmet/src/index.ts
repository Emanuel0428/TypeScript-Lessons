// step 1: import the required libraries
import express, { Request, Response } from "express";
import helmet from "helmet";

// step 2: create the express app
const app = express();

// step 3: use helmet for basic security
app.use(helmet());

// step 4: custom helmet configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// step 5: use the express.json middleware
app.use(express.json());

// step 6: create the security info endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({ 
    message: "🛡️ Secured with Helmet!",
    securityHeaders: {
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "X-XSS-Protection": "0",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
      "Content-Security-Policy": "Applied"
    }
  });
});

// step 7: create the headers info endpoint
app.get("/headers", (req: Request, res: Response) => {
  res.json({
    message: "📋 Request headers",
    headers: req.headers,
    secureConnection: req.secure,
    protocol: req.protocol
  });
});

// step 8: start the server
app.listen(4000, () => console.log("🚀 Secure server with Helmet at http://localhost:4000"));

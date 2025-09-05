// step 1: import the required libraries
import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { buildSchema } from "graphql";

// step 2: create the express app
const app = express();

// step 3: define GraphQL schema
const typeDefs = `
  type User {
    id: ID!
    name: String!
    email: String!
    age: Int
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
  }

  type Mutation {
    createUser(name: String!, email: String!, age: Int): User!
    updateUser(id: ID!, name: String, email: String, age: Int): User
    deleteUser(id: ID!): Boolean!
  }
`;

// step 4: create mock data
let users = [
  { id: "1", name: "John Doe", email: "john@example.com", age: 30 },
  { id: "2", name: "Jane Smith", email: "jane@example.com", age: 25 },
  { id: "3", name: "Bob Johnson", email: "bob@example.com", age: 35 }
];

// step 5: define resolvers
const resolvers = {
  Query: {
    users: () => users,
    user: (_: any, { id }: { id: string }) => users.find(user => user.id === id)
  },
  Mutation: {
    createUser: (_: any, { name, email, age }: { name: string; email: string; age?: number }) => {
      const newUser = {
        id: String(users.length + 1),
        name,
        email,
        age: age || 0
      };
      users.push(newUser);
      return newUser;
    },
    updateUser: (_: any, { id, name, email, age }: { id: string; name?: string; email?: string; age?: number }) => {
      const userIndex = users.findIndex(user => user.id === id);
      if (userIndex === -1) return null;
      
      if (name) users[userIndex].name = name;
      if (email) users[userIndex].email = email;
      if (age !== undefined) users[userIndex].age = age;
      
      return users[userIndex];
    },
    deleteUser: (_: any, { id }: { id: string }) => {
      const userIndex = users.findIndex(user => user.id === id);
      if (userIndex === -1) return false;
      
      users.splice(userIndex, 1);
      return true;
    }
  }
};

// step 6: create Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// step 7: start the server
async function startServer() {
  await server.start();
  
  app.use(express.json());
  app.use('/graphql', expressMiddleware(server));
  
  app.get('/', (req, res) => {
    res.json({ 
      message: "🚀 GraphQL server running!",
      graphql: "http://localhost:4000/graphql",
      playground: "Visit /graphql for GraphQL playground"
    });
  });
  
  app.listen(4000, () => {
    console.log('🚀 GraphQL server running at http://localhost:4000/graphql');
  });
}

startServer().catch(error => {
  console.error('❌ Error starting server:', error);
});

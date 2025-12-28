FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the frontend
RUN npm run build

# Serve the built app using a simple HTTP server
# For production, we could use `serve` package or nginx, but for simplicity we'll use node-http-server
# Alternative: use `npm install -g serve` and `serve -s dist -l 8000`
RUN npm install -g serve

EXPOSE 8000

CMD ["serve", "-s", "dist", "-l", "8000"]

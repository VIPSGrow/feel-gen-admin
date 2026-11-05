# Step 1: Base image (Node 20 LTS use kar rahe hain)
FROM node:20-alpine AS builder
WORKDIR /app

# Step 2: Dependencies install karein
COPY package*.json ./
RUN npm install

# Step 3: Source code copy karein aur build karein
# NEXT_PUBLIC_* values are embedded into the client bundle at build time.
COPY . .

# Pass deployment-specific values with --build-arg when building the image.
ARG NEXT_PUBLIC_API_URL=https://backend.feelsafeco.in
ARG NEXT_PUBLIC_APP_URL=https://panel.feelsafeco.in
ARG NEXT_PUBLIC_RAZORPAY_KEY_ID
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_RAZORPAY_KEY_ID=$NEXT_PUBLIC_RAZORPAY_KEY_ID

RUN npm run build

# Step 4: Production stage (Size kam rakhne ke liye)
FROM node:20-alpine
WORKDIR /app

# Builder stage se sirf zaroori files copy karein
COPY --from=builder /app ./

# Port 3000 expose karein (Agar aap port badalna chahte hain toh yahan change karein)
EXPOSE 3001

# Next.js app start karne ki command
CMD ["npm", "start"]
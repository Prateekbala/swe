#!/bin/bash

echo "🌊 Water Quality Dashboard - Database Setup"
echo "==========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create a .env file with your DATABASE_URL"
    exit 1
fi

echo "📋 Step 1: Checking Prisma connection..."
npx prisma db push --skip-generate

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Database connection failed!"
    echo ""
    echo "Please fix your DATABASE_URL in .env file:"
    echo "  1. Go to Supabase Dashboard → Project Settings → Database"
    echo "  2. Copy the 'Direct connection' URI (not pooler)"
    echo "  3. Replace [YOUR-PASSWORD] with your password (URL-encoded)"
    echo "  4. Update .env file"
    echo ""
    echo "Example:"
    echo '  DATABASE_URL="postgresql://user:password@db.xxx.supabase.co:5432/postgres"'
    echo ""
    exit 1
fi

echo "✅ Database connection successful!"
echo ""

echo "📋 Step 2: Pushing schema to database..."
npx prisma db push

if [ $? -ne 0 ]; then
    echo "❌ Failed to push schema"
    exit 1
fi

echo "✅ Schema pushed successfully!"
echo ""

echo "📋 Step 3: Generating Prisma Client..."
npx prisma generate

echo "✅ Prisma Client generated!"
echo ""

echo "📋 Step 4: Seeding database with mock data..."
npx prisma db seed

if [ $? -ne 0 ]; then
    echo "❌ Failed to seed database"
    exit 1
fi

echo "✅ Database seeded successfully!"
echo ""

echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Run: npm run dev"
echo "  2. Visit: http://localhost:3000/dashboard"
echo ""

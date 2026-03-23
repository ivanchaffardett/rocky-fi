#!/bin/bash
# Quick reference for testing commands

echo "🧪 Rocky-Fi Auth + Sync Testing Commands"
echo "========================================"
echo ""

# Development
echo "1️⃣ Start dev server:"
echo "   npm run dev"
echo ""

# Building
echo "2️⃣ Build for production:"
echo "   npm run build"
echo ""

# Type checking
echo "3️⃣ Check TypeScript:"
echo "   npx tsc --noEmit"
echo ""

# Linting
echo "4️⃣ Lint code:"
echo "   npm run lint"
echo ""

# Testing
echo "5️⃣ Navigate to pages:"
echo "   http://localhost:3000/login            (sign in page)"
echo "   http://localhost:3000/settings         (profile + sync UI)"
echo "   http://localhost:3000/expenses         (add expenses)"
echo ""

# Supabase (if using local emulator)
echo "6️⃣ Supabase local emulator (requires Docker):"
echo "   npm install -g supabase"
echo "   supabase start"
echo "   supabase stop"
echo ""

# Debugging
echo "7️⃣ Open DevTools:"
echo "   Chrome: F12 or Cmd+Option+I (Mac)"
echo "   Firefox: F12 or Cmd+Option+I (Mac)"
echo ""

echo "📖 For detailed testing, see:"
echo "   • TESTING_CHECKLIST.md (7-step quick test)"
echo "   • AUTH_SYNC_TESTING.md (detailed scenarios)"
echo "   • TESTING_FLOW_DIAGRAM.md (visual flows)"
echo "   • QUICK_LOCAL_TEST.md (testing options)"
echo ""

echo "✅ Pre-requisites before testing:"
echo "   1. Create Supabase tables (see IMPLEMENTATION_SUMMARY.md)"
echo "   2. Enable Google OAuth in Supabase"
echo "   3. Update .env.local with Supabase credentials"
echo "   4. Run: npm run dev"
echo ""


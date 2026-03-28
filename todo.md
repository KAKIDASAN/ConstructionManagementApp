# BuildAI Platform TODO

## Database & Schema
- [x] Design and create all database tables (users extended, projects, workers, jobs, suppliers, orders, messages, files, designs)
- [x] Push database migrations

## Backend / tRPC Routers
- [x] Role-based auth with extended user roles (house_owner, engineer, worker, supplier, admin)
- [x] Projects CRUD router
- [x] Workers profiles and jobs router
- [x] Suppliers profiles and orders router
- [x] Cost estimation router
- [x] AI design engine router (LLM integration)
- [x] Messages/chat router
- [x] File upload router (S3 storage)
- [x] Dashboard stats router

## Frontend - Layout & Navigation
- [x] Dark cyberpunk theme (global CSS variables)
- [x] DashboardLayout with role-based sidebar navigation
- [x] Role selection on first login
- [x] Landing page / Home dashboard per role

## Frontend - Dashboards
- [x] House Owner dashboard with stats
- [x] Engineer/Professional dashboard
- [x] Worker dashboard
- [x] Supplier dashboard
- [x] Admin dashboard with user management

## Frontend - Core Features
- [x] My Projects page (CRUD)
- [x] Project Detail page
- [x] Find Workers page (browse + hire)
- [x] Find Suppliers page (browse + order)
- [x] Jobs management page (post/manage)
- [x] Available Jobs page (worker view)
- [x] My Jobs page (worker view)
- [x] Orders page (owner view)
- [x] Incoming Orders page (supplier view)
- [x] Cost Estimation calculator

## Frontend - Advanced Features
- [x] AI Design Engine page (LLM-powered design generation)
- [x] Modular House Builder (drag-and-drop rooms)
- [x] 3D Visualization (Canvas-based interactive viewer)
- [x] In-app Messaging / Chat
- [x] File upload page with S3 storage

## Frontend - Profile & Settings
- [x] Worker profile management page
- [x] Supplier profile management page
- [x] Settings page
- [x] Admin users management page

## Testing & Deployment
- [x] Write vitest tests for key routers (32 tests passing)
- [x] Verify all features in browser
- [x] Save checkpoint and deliver permanent URL

## Bug Fixes
- [x] Fix 404 on /admin/analytics page
- [x] Verify all sidebar nav links have matching routes

## New Features
- [x] 2D Drawing workspace page with canvas-based drawing tools
- [x] Add 2D Drawing to sidebar navigation for house_owner and engineer roles
- [x] Add route in App.tsx for /drawing

## 2D & 3D Drawing Platform Upgrade
- [x] Upgrade 2D Drawing: room templates (bedroom, kitchen, bathroom, hall, balcony)
- [x] Upgrade 2D Drawing: measurement/dimension labels with real-world scale
- [x] Upgrade 2D Drawing: layers panel for organizing elements
- [x] Upgrade 2D Drawing: wall drawing mode with auto-snap
- [x] Upgrade 2D Drawing: furniture/fixture library
- [x] Upgrade 2D Drawing: improved toolbar UX with grouped tools
- [x] Upgrade 3D Visualization: interactive room placement and editing
- [x] Upgrade 3D Visualization: texture/material selection for walls, floors, roof
- [x] Upgrade 3D Visualization: camera controls (orbit, pan, zoom, walkthrough)
- [x] Upgrade 3D Visualization: lighting controls (sun position, ambient)
- [x] Upgrade 3D Visualization: export 3D model screenshot
- [x] Ensure both 2D and 3D are accessible from sidebar for all relevant roles

## Tesla Smart Home Construction Redesign
- [x] Research Tesla design language (dark premium, neon accents, glass-morphism)
- [x] Redesign global CSS theme with Tesla color palette, fonts, glass effects
- [x] Add Google Font (Inter/Space Grotesk) for futuristic typography
- [x] Create glass-morphism card styles and neon glow utilities
- [x] Add smooth micro-animations and transitions
- [x] Redesign DashboardLayout sidebar with Tesla-style navigation
- [x] Redesign Home dashboard with premium Tesla aesthetic
- [x] Redesign RoleSelect page with Tesla-style cards
- [x] Polish all remaining pages for visual consistency
- [x] Ensure dark theme consistency across all components

## Original Design Recreation
- [x] Top navbar: BuildAI logo + TAMIL NADU branding, hamburger menu toggle, user profile + role badge + Logout
- [x] Sidebar: Collapsible hamburger menu with all original items (Home, 3D Builder, AI Design, Tracking, Leads, Smart Home, Admin) + new items (Dashboard, My Projects, Find Workers, Find Materials, Cost Estimation, 2D Drawing, Messages, etc.)
- [x] 3D House Builder: Land Details left panel, 2D Plan/3D View center canvas with tabs (Dimensions, Furniture, Vastu Tips, Clear, Reset), Room Properties + Live Calculations right panel
- [x] Landing page: "The Tesla of Construction" hero with dark background, blueprint overlay, Start Building + Try AI Design CTAs
- [x] Consistent dark theme with cyan/blue accents matching original
- [x] All new features preserved and accessible from sidebar
- [x] Fix sidebar menu to exactly match original screenshot: Home, 3D Builder, AI Design, Tracking, Leads, Smart Home, Admin, Dashboard, My Projects, Find Workers, Find Materials (and keep all existing menus below)
- [x] Fix sidebar menu overlap: user profile footer overlaps menu items when scrolling
- [x] Align sidebar menus: widen sidebar, consistent icon+text alignment, section dividers between menu groups
- [x] Add E-Sign menu to top navbar
- [x] E-Sign landing page with two role selection boxes (Admin Panel / Staff)
- [x] E-Sign Admin login form (username + password)
- [x] E-Sign Staff login form (username + password)
- [x] E-Sign database schema and backend auth procedures
- [x] Register E-Sign routes in App.tsx
- [x] Fix tRPC error: API returning HTML instead of JSON (server crash or route misconfiguration)
- [x] Add CONTRACT MANAGEMENT section to sidebar: Contracts, Progress, Reports
- [x] Add PEOPLE section to sidebar: Subcontractors, Assignments
- [x] Add FINANCE section to sidebar: Financials
- [x] Add SYSTEM section to sidebar: Documents, Notifications, Settings
- [x] Create placeholder pages for all new menu items and register routes
- [x] Rebuild 2D Drawing page as proper floor plan editor with canvas (draw walls, rooms, doors, windows)
- [x] Rebuild 3D View page to auto-generate 3D model from 2D floor plan data
- [x] Connect 2D→3D: after drawing in 2D, auto-navigate to 3D view with the floor plan rendered
- [x] Both 2D and 3D must work properly end-to-end
- [x] Add 3D walkthrough mode: first-person camera with WASD movement controls
- [x] Add walkthrough toggle button in the 3D view UI
- [x] Add mouse look (pointer lock) for looking around during walkthrough
- [x] Add mini-map or exit button to return to orbit view from walkthrough

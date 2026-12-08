# RSU Shuttle Tracker Project

Prepared by: Team / Project Contributors
Project: Shuttle Bus Tracking System
Repository: https://github.com/kaungmi67-dotcom/rsu_bus.git

## 1. What I Have Achieved So Far

My main responsibility in this sprint was the public web frontend for the shuttle tracking system. I focused on building a clean, usable interface that displays routes, stops, live vehicle status, and map-based route tracking.

### 1.1 Frontend Application Setup

- Built the Next.js frontend project in the root repository.
- Removed unrelated backend and duplicate folders from the active deployment source.
- Kept the project structure clean so the main branch reflects only the deployable frontend app.
- Prepared the app for deployment and final project handoff.

### 1.2 Route and Stop Data Integration

- Integrated API calls to fetch available route information from the backend.
- Connected the frontend to retrieve route stops and ordered stop data.
- Displayed route details such as route code, route name, and route status.
- Ensured the selected route updates the map and route-specific data properly.

### 1.3 Live Vehicle Tracking

- Connected the app to the backend vehicle endpoint for vehicle list retrieval.
- Displayed vehicle information such as vehicle ID, route association, speed, heading, and coordinates.
- Integrated live socket updates to refresh vehicle states in near real time.
- Ensured the app updates appropriately when a vehicle reports a new location.

### 1.4 Map Visualization

- Integrated a map view to display route geometry, stop markers, and live vehicle positions.
- Added route selection controls so the user can view a specific route and its active vehicles.
- Displayed the current route and vehicle information in a summary panel for easier monitoring.

### 1.5 Simulator Access and Demo Support

- Added a simulator link for vehicle simulation testing.
- Included a direct access button to the local simulator page for team validation.
- This helps with demonstration and manual data testing before full live deployment.

### 1.6 Deployment Cleanup and Project Stability

- Removed backend-only folders and duplicate versions from the repo.
- Confirmed the project is now in a single clean frontend structure.
- Ensured the source tree is ready for main-branch deployment.

---

## 2. Progress Status and Demo Evidence

### Overall Status

The project is in a stable frontend-ready stage. The application is functioning properly locally, the production build passes, and the repository is cleaned for final deployment.

### 2.1 Local Runtime Status

- Frontend app runs successfully at `http://localhost:3000`
- Production build completed successfully with Next.js
- The app loads route data and displays the map interface correctly

### 2.2 Demo / Screenshot Evidence

The current app contains the following visible functionality:

- Route selection dropdown
- Map display for stops and route path
- Live vehicle list with status and coordinates
- Summary cards for route, stops, and active vehicles
- Vehicle simulator button

Figure 1: Frontend Home Dashboard
![Dashboard Overview](docs/screenshots/dashboard-overview.png)

Figure 2: Route Selection and Live Tracking View
![Route View](docs/screenshots/route-view.png)

Figure 3: Vehicle Tracking Details
![Vehicle Tracking](docs/screenshots/vehicle-tracking.png)

> These screenshots should be replaced with actual images captured from the project during the final presentation or demo.

### 2.3 Build Verification

The following verification was performed successfully:

- `npm run build`
- Result: `Compiled successfully`

### 2.4 Current Testing Summary

| Component | Status |
| --- | --- |
| Frontend app | Working |
| Route selection | Working |
| Stop data loading | Working |
| Vehicle data loading | Working |
| Real-time updates | Working via backend socket flow |
| Production build | Successful |
| Repo cleanup | Completed |

---

## 3. Roles and Responsibilities

### My Role: Frontend Developer / Project Integration Lead

I am responsible for the public web application, including:

- Developing and maintaining the Next.js interface.
- Integrating the application with backend APIs.
- Rendering route and stop data on the map.
- Displaying live vehicle status and telemetry.
- Cleaning the repository and preparing the final deployable version.
- Verifying that the frontend app is stable and production-ready.

### Team Collaboration

- Backend team: Responsible for backend APIs, database access, and route/vehicle data delivery.
- Mobile team: Responsible for vehicle-side tracking and GPS updates.
- Admin/Public Web team: Responsible for dashboard and monitoring interfaces using live data.
- All groups must maintain compatible API contracts and data payload formats for successful integration.

---

## 4. Planning Ahead

My next steps are:

1. Complete final frontend clean-up and deployment validation.
2. Confirm API and socket URLs are correct for staging or production hosting.
3. Verify live vehicle updates under real route conditions.
4. Improve visual clarity and user experience for map and route details.
5. Prepare final project documentation and demo screenshots.
6. Finalize deployment on the target hosting platform.

### Short-term goals

- Ensure the public web app is fully stable in the deployed environment.
- Review route and vehicle display logic for edge cases.
- Confirm data updates appear correctly when multiple vehicles are active.

### Mid-term goals

- Improve responsive UI for mobile and desktop screens.
- Add better route filters and data summaries.
- Improve error handling when backend data is unavailable.

### Long-term goals

- Expand map analytics and route monitoring.
- Add dashboard performance improvements.
- Support more production-grade deployment and monitoring features.

---

## 5. Execution Approach

I follow a structured workflow to ensure the project remains stable and deployable.

### Step 1: Understand the Requirements

Review the required user flow, API needs, and expected UI behavior before implementation.

### Step 2: Implement the Frontend Features

Build the UI for route selection, route detail cards, map rendering, and live vehicle tracking panels.

### Step 3: Connect to the Backend

Use backend endpoints to load routes, stops, vehicles, and route geometry.

### Step 4: Validate Functionality

Run the app locally and test the route flow, map display, and live tracking behavior.

### Step 5: Check Build Quality

Run the frontend production build and confirm there are no compile errors.

### Step 6: Clean the Repository

Remove backend-only and duplicate content so the main branch reflects only the frontend project.

### Step 7: Prepare for Deployment

Confirm the final app structure is ready for Vercel or other deployment hosting.

---

## Conclusion

This sprint marks a significant milestone for the project. The frontend application has been developed into a stable, functional shuttle tracking interface that displays route information, shows live bus data, and supports operational monitoring through a map-based dashboard.

The most important achievement was the final cleanup and stabilization of the project. By removing unrelated backend and duplicate content, the repository is now clean and focused on the actual frontend deliverable. This final structure makes the app easier to deploy, maintain, and present.

The current version is ready for presentation and further integration testing. The next priority is to complete final deployment verification and ensure the app remains fully aligned with the backend services and live tracking flow.

Overall, the project has reached a usable and deployable stage, and the frontend is ready for the next phase of review and production preparation.

#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: "QureFlo healthcare app - Massive feature update: AskNursy AI, Order Tracking with map, Medicine Reminders, Prescription OCR Scan, Video Consultation, Payment Checkout UI, Notifications, Product listings by category (Tata 1mg style), SOS button, Modern auth pages, QureFlo branding"

backend:
  - task: "Order Tracking API"
    implemented: true
    working: true
    file: "server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
        - agent: "main"
        - comment: "GET /api/orders/{order_id}/tracking returns tracking steps, driver info, ETA"

  - task: "Medicine Reminders CRUD API"
    implemented: true
    working: true
    file: "server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
        - working: true
        - agent: "main"
        - comment: "GET/POST/PUT/DELETE /api/reminders endpoints"

  - task: "SOS Emergency API"
    implemented: true
    working: true
    file: "server.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
        - working: true
        - agent: "main"
        - comment: "POST /api/sos returns ambulance dispatch confirmation"

frontend:
  - task: "QureFlo Branding - Splash Screen"
    implemented: true
    working: true
    file: "app/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false

  - task: "Modern Role Select Page"
    implemented: true
    working: true
    file: "app/role-select.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false

  - task: "Modern Register Page"
    implemented: true
    working: true
    file: "app/register.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false

  - task: "Modern Login Page"
    implemented: true
    working: true
    file: "app/login.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false

  - task: "Enhanced Home Page with AskNursy, SOS, Products by Category"
    implemented: true
    working: true
    file: "app/(tabs)/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true

  - task: "Order Tracking with Map UI"
    implemented: true
    working: true
    file: "app/order-tracking.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true

  - task: "Medicine Reminders Screen"
    implemented: true
    working: true
    file: "app/medicine-reminders.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true

  - task: "Prescription OCR Scan Screen"
    implemented: true
    working: true
    file: "app/prescription-scan.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false

  - task: "Video Consultation Screen"
    implemented: true
    working: true
    file: "app/video-consultation.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false

  - task: "Payment Checkout UI"
    implemented: true
    working: true
    file: "app/payment-checkout.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false

  - task: "Notifications Screen"
    implemented: true
    working: true
    file: "app/notifications.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false

metadata:
  created_by: "main_agent"
  version: "4.0"
  test_sequence: 1
  run_ui: false

test_plan:
  current_focus:
    - "Order Tracking API"
    - "Medicine Reminders CRUD API"
    - "Enhanced Home Page"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    - agent: "main"
    - message: "Massive feature update complete. Added 6 new screens (order-tracking, medicine-reminders, prescription-scan, video-consultation, payment-checkout, notifications). Updated all auth pages with modern design. Renamed to QureFlo. Added AskNursy section, SOS button, product listings by category on home page. Backend has new APIs for order tracking, medicine reminders. Please test the backend APIs first - order tracking GET, reminders CRUD, SOS POST."

# Components Documentation

## Timezone Components

### TimezoneTimeline

**Location:** `src/components/timezone/TimezoneTimeline.tsx`

**Description:**  
A comprehensive timeline visualization component that displays timezones and allows meeting scheduling through an interactive drag-and-drop interface.

**Props:**
- `timezones: TimelineTimezoneData[]` - Array of timezone data with working hours information
- `date: DateTime` - The selected date for the timeline

**Features:**
- Horizontal timeline showing a 24-hour view for each timezone
- Color-coded clock visualization (yellow for working hours, blue for AM, amber for PM)
- Working hours total display with yellow badge for each timezone
- Interactive meeting creation through drag-and-drop selection
- Meeting management (create, view, edit, delete) 
- Intelligent meeting overlap handling with multi-row display
- Automatic timezone conversion for all times
- Overlap detection to find optimal meeting times
- Dark mode support
- Responsive design to avoid horizontal scrolling
- Perspective switching to view timeline from different timezone viewpoints

**Visual Elements:**
- Clock icons showing correct local time in each timezone
- Meeting blocks with hours prefix (e.g., "2h Meeting Title")
- Overlap indicator showing common available hours
- Dotted borders indicating optimal meeting times
- Color-coded meeting visualization

**Usage Example:**
```tsx
import TimezoneTimeline from '../components/timezone/TimezoneTimeline';
import { DateTime } from 'luxon';

// Inside your component
<TimezoneTimeline 
  timezones={selectedTimezones} 
  date={DateTime.now()} 
/>
```

**Dependencies:**
- Luxon for date/time management
- React hooks for state management
- Tailwind CSS for styling

**Related Components:**
- TimezoneManager
- TimezoneCard
- DatePicker

### TimezoneManager

**Location:** `src/components/timezone/TimezoneManager.tsx`

**Description:**  
The main controller component for timezone management that coordinates timezone selection, display, and configuration management.

**Features:**
- Timezone selection and management interface
- Saved configuration management with MongoDB persistence
- Date selection for timeline view
- Configuration naming and saving functionality
- Pro features gating based on user membership level
- Working hours customization per timezone
- Timezone deletion and reordering
- Configuration sharing (for Pro users)

**Visual Elements:**
- Configuration save/load interface
- Timezone cards with interactive controls
- Date selection controls
- Status messages for operations

**Dependencies:**
- Authentication context for user status
- Settings context for user preferences
- API service for backend communication
- Luxon for date/time handling

### TimezoneCard

**Location:** `src/components/timezone/TimezoneCard.tsx`

**Description:**  
Card component displaying information about a single timezone with controls for customization.

**Props:**
- `timezone: Timezone` - Timezone data to display
- `onDelete: (id: string) => void` - Handler for timezone removal
- `onWorkingHoursChange: (id: string, start: string, end: string) => void` - Handler for working hours updates
- `index: number` - Position in the timezone list

**Features:**
- Current time display with real-time updates
- Working hours configuration with time pickers
- UTC offset display
- Timezone removal option
- Drag handle for reordering (when supported by parent)
- Color-coded background based on assigned timezone color

### TimezoneSearch

**Location:** `src/components/timezone/TimezoneSearch.tsx`

**Description:**  
Search component for finding and selecting timezones to add to the timeline.

**Props:**
- `onTimezoneSelect: (timezone: Timezone) => void` - Handler for timezone selection

**Features:**
- Autocomplete search with smart ranking algorithm
- City and timezone identifier matching
- Quick selection of popular business hubs
- Search results with city, country, and timezone information
- Dark mode support with appropriate styling

### DatePicker

**Location:** `src/components/timezone/DatePicker.tsx`

**Description:**  
Component for selecting dates to view in the timezone timeline.

**Props:**
- `selectedDate: DateTime` - Currently selected date
- `onDateChange: (date: DateTime) => void` - Handler for date changes

**Features:**
- Calendar date picker interface
- Quick navigation to today, tomorrow, etc.
- Date format localization based on user settings

### FavoriteTimezones

**Location:** `src/components/timezone/FavoriteTimezones.tsx`

**Description:**  
Component for managing saved timezone configurations and favorites.

**Features:**
- List view of saved configurations
- Create, edit, delete operations for configurations
- Quick load functionality
- Empty state handling with instructions
- Confirmation dialogs for destructive operations

### EditConfigNameModal

**Location:** `src/components/timezone/EditConfigNameModal.tsx`

**Description:**  
Modal component for editing timezone configuration names.

**Props:**
- `isOpen: boolean` - Control modal visibility
- `onClose: () => void` - Handler for modal closing
- `configName: string` - Current configuration name
- `onSave: (name: string) => void` - Handler for saving updated name

## Shared Components

### ConfirmationDialog

**Location:** `src/components/shared/ConfirmationDialog.tsx`

**Description:**  
Reusable confirmation dialog component for confirming user actions.

**Props:**
- `isOpen: boolean` - Control dialog visibility
- `onClose: () => void` - Handler for dialog dismissal
- `onConfirm: () => void` - Handler for confirmation action
- `title: string` - Dialog title
- `message: string` - Dialog message
- `confirmText: string` - Text for confirm button
- `cancelText: string` - Text for cancel button

### Layout

**Location:** `src/components/Layout.tsx`

**Description:**  
Main application layout component providing consistent structure across pages.

**Features:**
- Header with navigation
- Main content area with appropriate padding
- Footer with links and copyright
- Responsive design for all screen sizes
- Dark mode support

### ProtectedRoute

**Location:** `src/components/ProtectedRoute.tsx`

**Description:**  
Route guard component to protect authenticated routes from unauthorized access.

**Features:**
- Authentication status checking
- Redirect to login for unauthenticated users
- Loading state during authentication check

## Settings Components

### SettingsForm

**Location:** `src/components/settings/SettingsForm.tsx`

**Description:**  
Form component for managing user settings and preferences.

**Features:**
- Theme selection (light/dark mode)
- Time format preference (12h/24h)
- Working hours customization
- Weekend days selection
- Settings persistence with database integration
- Form validation and error handling
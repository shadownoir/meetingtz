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
- Color-coded clock visualization (yellow for working hours, blue for AM, indigo for PM)
- Working hours total display with yellow badge for each timezone
- Interactive meeting creation through drag-and-drop selection
- Meeting management (create, view, edit, delete) 
- Intelligent meeting overlap handling with multi-row display
- Automatic timezone conversion for all times
- Overlap detection to find optimal meeting times
- Dark mode support
- Responsive design to avoid horizontal scrolling

**Visual Elements:**
- Clock icons showing correct local time in each timezone
- Meeting blocks with hours prefix (e.g., "2h Meeting Title")
- Overlap indicator showing common available hours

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
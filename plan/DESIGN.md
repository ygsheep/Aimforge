---
name: AimForge Dark
colors:
  primary: "#D97757"
  primary-hover: "#E38866"
  secondary: "#475569"
  surface: "#262624"
  surface-secondary: "#30302E"
  surface-tertiary: "#363432"
  border: "#3D3B39"
  border-hover: "#4D4B49"
  on-surface: "#E8E6E3"
  on-surface-muted: "#A39E9A"
  on-surface-faint: "#6B6866"
  error: "#F14C4C"
  success: "#4EC9B0"
  warning: "#DDB100"
  link: "#D97757"
  link-hover: "#E38866"
  code-bg: "#2A2826"
  code-text: "#E8A87C"
  highlight-bg: "rgba(217, 119, 87, 0.15)"
  selection: "rgba(217, 119, 87, 0.25)"
typography:
  body-md:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif
    fontSize: 16px
    fontWeight: 400
  body-sm:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif
    fontSize: 14px
    fontWeight: 400
  mono:
    fontFamily: "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", monospace
    fontSize: 14px
rounded:
  sm: 4px
  md: 8px
  lg: 12px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
---

# AimForge - Design System

## Overview

A professional dark-themed desktop application for FPS game AI annotation. Inspired by Claude's warm, focused interface with high information density and low visual noise.

## Design Philosophy

- **Warm & Focused**: Use warm neutrals and accent colors to reduce eye strain during long annotation sessions
- **High Information Density**: Support complex multi-panel layouts without clutter
- **Keyboard-First**: Full keyboard navigation for efficient workflow
- **Clear Visual Hierarchy**: Important elements (canvas, detection boxes) stand out

## Color System

### Primary Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | #D97757 | CTAs, active states, key interactive elements |
| `primary-hover` | #E38866 | Hover states for primary elements |
| `secondary` | #475569 | Supporting UI, chips, secondary actions |

### Surface Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `surface` | #262624 | Main background, canvas area |
| `surface-secondary` | #30302E | Panels, sidebars, dialogs |
| `surface-tertiary` | #363432 | Cards, elevated surfaces |
| `border` | #3D3B39 | Dividers, input borders |
| `border-hover` | #4D4B49 | Hover borders |

### Text Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `on-surface` | #E8E6E3 | Primary text |
| `on-surface-muted` | #A39E9A | Secondary text, labels |
| `on-surface-faint` | #6B6866 | Placeholders, disabled |

### Semantic Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `error` | #F14C4C | Errors, destructive actions |
| `success` | #4EC9B0 | Success states, verified |
| `warning` | #DDB100 | Warnings |
| `link` | #D97757 | Links |
| `link-hover` | #E38866 | Link hover |

### Code & Highlight

| Token | Hex | Usage |
|-------|-----|-------|
| `code-bg` | #2A2826 | Code blocks |
| `code-text` | #E8A87C | Code text |
| `highlight-bg` | rgba(217, 119, 87, 0.15) | Text highlight background |
| `selection` | rgba(217, 119, 87, 0.25) | Text selection |

### Annotation Box Colors

| Class | Hex | Usage |
|-------|-----|-------|
| `person` | #4A90D9 | Person detection box |
| `radar` | #4CAF50 | Radar detection box |
| `enemy` | #E53935 | Enemy detection box |
| `item` | #FFC107 | Item detection box |

## Typography

### Font Stack

```css
--font-text: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", "SF Pro Display", sans-serif;
--font-mono: "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Menlo, "Courier New", monospace;
```

### Type Scale

| Style | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `heading-xl` | 24px | 600 | 1.3 | Page titles |
| `heading-lg` | 20px | 600 | 1.3 | Section headers |
| `heading-md` | 16px | 600 | 1.4 | Panel headers |
| `body-md` | 16px | 400 | 1.7 | Primary content |
| `body-sm` | 14px | 400 | 1.5 | Secondary content |
| `body-xs` | 12px | 400 | 1.4 | Labels, captions |
| `mono` | 14px | 400 | 1.5 | Code, logs |

## Spacing System

Base unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Tight spacing, icon margins |
| `sm` | 8px | Component internal padding |
| `md` | 16px | Standard padding, gaps |
| `lg` | 24px | Section spacing |
| `xl` | 32px | Major section gaps |

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 4px | Buttons, small elements |
| `md` | 8px | Cards, inputs, panels |
| `lg` | 12px | Dialogs, modals |

## Components

### Buttons

- **Primary**: Filled with `primary` color, white text, 8px radius
- **Secondary**: Border with `border` color, `on-surface` text
- **Ghost**: No border, subtle hover background
- **Danger**: Filled with `error` color

States: default → hover (+10% brightness) → active (-5% brightness) → disabled (50% opacity)

### Inputs

- Background: `surface-tertiary`
- Border: 1px `border`
- Border hover: 1px `border-hover`
- Focus: 2px `primary` outline
- Height: 36px
- Padding: 8px 12px

### Panels

- Background: `surface-secondary`
- Border: 1px `border`
- Border radius: 8px
- Header: 40px height, border-bottom
- Content padding: 16px

### Detection Boxes

- Stroke width: 2px
- Fill: class color at 15% opacity
- Corner radius: 2px
- Label: class color background, black text
- Confidence badge: dark overlay, white text

### Scrollbars

- Track: transparent
- Thumb: `border` color
- Thumb hover: `border-hover`
- Width: 8px
- Border radius: 4px

### Tabs

- Style: Underline indicator
- Active: `primary` color bottom border (2px)
- Inactive: No border, `on-surface-muted` text
- Hover: `on-surface` text, subtle background
- Tab height: 40px
- Padding: 16px horizontal

### Modal/Dialog

- Background: `surface-secondary`
- Border: 1px `border`
- Border radius: 12px (`lg`)
- Shadow: 0 8px 32px rgba(0, 0, 0, 0.4)
- Header: 48px height, border-bottom
- Footer: 56px height, border-top, right-aligned buttons
- Overlay: rgba(0, 0, 0, 0.6)
- Animation: fade in 150ms + scale from 95% to 100%

### Slider

- Track: `border` color, 4px height
- Fill: `primary` color
- Thumb: 16px circle, `primary` fill, white border
- Thumb hover: scale 1.1
- Value label: `body-xs`, above thumb on drag

### Dropdown/Select

- Trigger: `surface-tertiary` background, 1px `border`
- Trigger height: 36px
- Dropdown: `surface-secondary` background, 8px radius
- Item height: 36px
- Item hover: `background-modifier-hover`
- Selected: `primary` text, checkmark icon

### Toggle Switch

- Width: 44px, Height: 24px
- Off: `border` background
- On: `primary` background
- Thumb: 20px circle, white fill
- Animation: 150ms ease-out

### Checkbox

- Size: 18px
- Unchecked: 1px `border` border
- Checked: `primary` fill, white checkmark
- Border radius: 4px
- Label gap: 8px

### Radio Button

- Size: 18px
- Unchecked: 1px `border` border
- Checked: `primary` fill, white inner circle
- Border radius: 50%
- Label gap: 8px

### Number Input

- Same as text input
- Buttons: 24px width, increment/decrement arrows
- Buttons border: `border` color

### Tooltip

- Background: `surface-tertiary`
- Text: `on-surface` color
- Padding: 6px 10px
- Border radius: 4px
- Arrow: 6px triangle
- Delay: 500ms show, 100ms hide
- Max width: 200px

### Context Menu

- Background: `surface-secondary`
- Border: 1px `border`
- Border radius: 8px
- Shadow: 0 4px 16px rgba(0, 0, 0, 0.3)
- Item height: 32px
- Item padding: 8px 12px
- Separator: 1px `border`, margin 4px 0
- Icon size: 16px
- Shortcut text: `on-surface-faint`, right-aligned

## Layout Structure

### Main Window

```
┌─────────────────────────────────────────────────────────────┐
│ Title Bar (32px) - custom, draggable                       │
├─────────────────────────────────────────────────────────────┤
│ Menu Bar (28px)                                            │
├──────────────────────────┬──────────────────────────────────┤
│                          │ Right Panel (280px)              │
│                          │ ┌────────────────────────────┐   │
│     Main Canvas          │ │ Model Panel                │   │
│     (flex: 1)            │ ├────────────────────────────┤   │
│                          │ │ Label Panel                │   │
│                          │ ├────────────────────────────┤   │
│                          │ │ Frame List                 │   │
│                          │ └────────────────────────────┘   │
├──────────────────────────┼──────────────────────────────────┤
│ Bottom Bar (48px)        │ Debug Panel (collapsible)       │
└──────────────────────────┴──────────────────────────────────┘
│ Status Bar (24px)                                          │
└─────────────────────────────────────────────────────────────┘
```

### Panel Dividers

- Width: 4px
- Color: `border`
- Hover: `primary`
- Draggable for resize

## Interactions

### Keyboard Navigation

- `Tab` / `Shift+Tab`: Navigate between focusable elements
- `Enter` / `Space`: Activate buttons, toggle checks
- `Arrow keys`: Navigate lists, adjust values
- `Escape`: Close dialogs, cancel operations

### Mouse Interactions

- Hover: Subtle background change
- Click: Immediate feedback
- Drag: Smooth, no lag
- Context menu: Right-click on applicable elements

### Animations

- Duration: 150ms for micro-interactions
- Easing: ease-out for enter, ease-in for exit
- Panel collapse: 200ms
- Modal fade: 150ms

## Do's and Don'ts

### Do

- Use primary color sparingly (only for main action)
- Maintain 4:1 contrast ratio for text
- Group related elements visually
- Provide clear visual feedback on interaction

### Don't

- Mix rounded (buttons) and sharp (inputs) corners
- Use pure black (#000000) in dark theme
- Overcrowd panels with too many controls
- Use bright/neon colors that cause eye strain

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-28
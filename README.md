# COMP3008-A4
**COMP3008 Assignment 4 : HotSpotMobile Implementation**

This parking application allows users to select a vehicle, explore available parking locations at Carleton University, compare parking lots, select a parking duration, and complete a simulated parking payment.

## Requirements
- Web browser (Google Chrome was used during testing).
- A local web server to run the application (VS Code Live Server was used during testing).
## How to Run
Once you cloned/downloaded the repo, open the project folder in Visual Studio Code and launch `index.html` using the **Live Server** extension.

## Where to Begin
Begin on the application's home screen.

1. Enter a license plate and vehicle make/model.
2. Select Carleton University as the parking location.
3. Select **Find Available Parking** to view the parking map.
4. Select a parking lot marker to view its information.
5. Use **Compare** to compare parking lots, or choose a lot to proceed.
6. Select a parking end time and review the calculated duration and cost.
7. Select a payment method and complete the simulated payment process.

## Implementation Notes
- Parking lot occupancy and pricing information use locally stored sample data.
- Vehicle preferences and wallet balance are stored using browser `localStorage`.

## Project Structure
- `index.html` – Application structure and interface elements.
- `css/styles.css` – Application styling and layout.
- `js/app.js` – Main application logic, interactions, validation, and navigation.
- `js/state.js` – Application state management.
- `js/parkingData.js` – Parking location and lot information.
- `js/parkingSession.js` – Parking availability, time restrictions, and cost calculations.
- `js/storage.js` – Browser storage operations for vehicle preferences and wallet balance.
- `assets/images/` – Application logo and parking map images.
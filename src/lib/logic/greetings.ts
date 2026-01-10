export function getSmartGreeting(name: string) {
  const hour = new Date().getHours()
  const firstName = name.split(" ")[0]

  let timeOfDay = "Morning"
  let message = ""
  
  // Logic: Time-aware + Contextual Puns
  if (hour < 5) {
    timeOfDay = "Night"
    message = "Burning the midnight oil? You're a legend."
  } else if (hour < 12) {
    timeOfDay = "Morning"
    message = "Time to conquer the day. Coffee first?"
  } else if (hour < 17) {
    timeOfDay = "Afternoon"
    message = "Keep that momentum going!"
  } else if (hour < 22) {
    timeOfDay = "Evening"
    message = "Wrapping up or just getting started?"
  } else {
    timeOfDay = "Night"
    message = "Reviewing notes before bed? Smart move."
  }

  return {
    headline: `Good ${timeOfDay}, ${firstName}`,
    subline: message
  }
}
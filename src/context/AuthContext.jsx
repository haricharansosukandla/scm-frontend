import { createContext, useState, useEffect } from "react";
import api from "../api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(null);

// ✅ FETCH COURSES FROM BACKEND
const [courses, setCourses] = useState([]);

useEffect(() => {
api.get("/api/courses")
.then((res) => {
console.log("Courses from backend:", res.data);
setCourses(res.data);
})
.catch((err) => {
console.error("Error fetching courses:", err);
});
}, []);

const [enrollments, setEnrollments] = useState([]);
const [waitlist, setWaitlist] = useState([]);
const [supportTickets, setSupportTickets] = useState([]);
const [notifications, setNotifications] = useState([
{
id: 1,
userId: "all",
userType: "all",
type: "system",
title: "Welcome to SCM Platform",
message: "Welcome to Student Course Manager. Browse courses and start building your schedule!",
timestamp: new Date().toISOString(),
read: false
}
]);

// ✅ LOGIN (you can connect backend later)
const login = (email, role, password, username) => {
setUser({ email, role, password, username: username || email.split('@')[0] });
};

const logout = () => {
setUser(null);
};

// ✅ ADD COURSE (OPTIONAL: can connect backend later)
const addCourse = (course) => {
setCourses(prev => [...prev, course]);
};

const deleteCourse = (code) => {
setCourses(prev => prev.filter(course => course.code !== code));
};

// ✅ ENROLL COURSE (CONNECTED TO BACKEND)
const enrollCourse = (course) => {
if (!user) {
alert("Please login first");
return;
}

```
api.post("/api/enrollments", {
  courseCode: course.code,
  studentEmail: user.email
})
.then(() => {
  alert("✅ Enrolled Successfully");

  setEnrollments(prev => [
    ...prev,
    { studentEmail: user.email, course }
  ]);
})
.catch((err) => {
  console.error(err);
  alert("❌ Enrollment failed");
});
```

};

const unenrollCourse = (courseCode) => {
setEnrollments(prev => prev.filter(
e => !(e.studentEmail === user.email && e.course.code === courseCode)
));
};

// ✅ SUPPORT TICKETS
const createTicket = (ticket) => {
const newTicket = {
id: Date.now(),
studentEmail: user.email,
subject: ticket.subject,
description: ticket.description,
status: "Open"
};
setSupportTickets(prev => [...prev, newTicket]);
return newTicket.id;
};

const respondToTicket = (ticketId, response) => {
setSupportTickets(prev => prev.map(ticket => {
if (ticket.id === ticketId) {
return {
...ticket,
responses: [...(ticket.responses || []), response]
};
}
return ticket;
}));
};

const updateTicketStatus = (ticketId, status) => {
setSupportTickets(prev => prev.map(ticket =>
ticket.id === ticketId ? { ...ticket, status } : ticket
));
};

// ✅ NOTIFICATIONS
const addNotification = (notification) => {
const newNotification = {
id: Date.now(),
userId: user?.email,
title: notification.title,
message: notification.message,
timestamp: new Date().toISOString(),
read: false
};
setNotifications(prev => [newNotification, ...prev]);
};

const markNotificationAsRead = (notificationId) => {
setNotifications(prev => prev.map(notif =>
notif.id === notificationId ? { ...notif, read: true } : notif
));
};

const clearAllNotifications = () => {
setNotifications([]);
};

const enrolledCourses = user
? enrollments
.filter(e => e.studentEmail === user.email)
.map(e => e.course)
: [];

return (
<AuthContext.Provider
value={{
user,
login,
logout,
courses,
setCourses,
addCourse,
deleteCourse,
enrollCourse,
unenrollCourse,
enrollments,
enrolledCourses,
waitlist,
supportTickets,
createTicket,
respondToTicket,
updateTicketStatus,
notifications,
addNotification,
markNotificationAsRead,
clearAllNotifications
}}
>
{children}
</AuthContext.Provider>
);
};

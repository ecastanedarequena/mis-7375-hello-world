"use strict";
// Homework 3 — BrightCare Clinic. Each validator returns an error message or an empty string.
const $ = id => document.getElementById(id);
const form = $("registration");
const value = id => $(id).value;
const names = /^[A-Za-z'-]{1,30}$/;
const allowedAddress = /^[A-Za-z0-9 .,'#/-]{2,30}$/;
const allowedCity = /^[A-Za-z .'-]{2,30}$/;
const stateValues = new Set([...$("state").options].map(o => o.value).filter(Boolean));
const vaccineValues = ["Yes", "No", "Not sure"];
const conditionValues = ["Chicken pox","Measles","Mumps","COVID-19","Asthma","Diabetes"];
const chosen = name => [...form.querySelectorAll('input[name="'+name+'"]:checked')].map(e => e.value);
function dateError(){
  const m = +value("birthMonth"), d = +value("birthDay"), y = +value("birthYear");
  if(!value("birthMonth") || !value("birthDay") || !value("birthYear")) return "Enter all three date parts.";
  if(!/^\d{4}$/.test(value("birthYear")) || !/^\d{1,2}$/.test(value("birthMonth")) || !/^\d{1,2}$/.test(value("birthDay"))) return "Use numeric MM, DD, YYYY.";
  const date = new Date(0); date.setFullYear(y,m-1,d); date.setHours(0,0,0,0);
  if(date.getFullYear()!==y || date.getMonth()!==m-1 || date.getDate()!==d) return "Enter a valid calendar date.";
  const today=new Date(); today.setHours(0,0,0,0);
  const earliest=new Date(today); earliest.setFullYear(today.getFullYear()-120);
  if(date>today) return "Date of birth cannot be in the future.";
  if(date<earliest) return "Date must be within the past 120 years.";
  return "";
}
const validators = {
  firstName: () => names.test(value("firstName")) ? "" : "Use 1–30 letters, apostrophes or hyphens.",
  middleInitial: () => /^[A-Za-z]?$/.test(value("middleInitial")) ? "" : "Enter one letter or leave blank.",
  lastName: () => names.test(value("lastName")) ? "" : "Use 1–30 letters, apostrophes or hyphens.",
  birthMonth: () => /^(0?[1-9]|1[0-2])$/.test(value("birthMonth")) ? "" : "Enter a month from 01 to 12.",
  birthDay: () => /^(0?[1-9]|[12][0-9]|3[01])$/.test(value("birthDay")) ? "" : "Enter a day from 01 to 31.",
  birthYear: () => /^\d{4}$/.test(value("birthYear")) ? "" : "Enter a four-digit year.",
  birthDate: dateError,
  patientId: () => /^\d{9}$/.test(value("patientId")) ? "" : "Enter exactly nine digits; no letters or symbols.",
  email: () => /^[a-z0-9._%+-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/.test(value("email")) && value("email").length<=100 ? "" : "Use a valid email, e.g. name@example.com.",
  phone: () => /^\d{3}-\d{3}-\d{4}$/.test(value("phone")) ? "" : "Enter ten digits in 000-000-0000 format.",
  address1: () => allowedAddress.test(value("address1")) && /[A-Za-z0-9]/.test(value("address1")) && value("address1").trim().length>=2 ? "" : "Enter a valid 2–30 character street address.",
  address2: () => value("address2")==="" || (allowedAddress.test(value("address2")) && /[A-Za-z0-9]/.test(value("address2")) && value("address2").trim().length>=2) ? "" : "Leave blank or enter a valid 2–30 character address.",
  city: () => allowedCity.test(value("city")) && /[A-Za-z]/.test(value("city")) && value("city").trim().length>=2 ? "" : "Use 2–30 characters without digits.",
  state: () => stateValues.has(value("state")) ? "" : "Select a state, DC or Puerto Rico.",
  zip: () => /^\d{5}$/.test(value("zip")) ? "" : "Enter exactly five digits.",
  conditions: () => chosen("conditions").every(x=>conditionValues.includes(x)) ? "" : "Choose only the listed conditions.",
  vaccination: () => chosen("vaccination").length===1 && vaccineValues.includes(chosen("vaccination")[0]) ? "" : "Select a vaccination status.",
  pain: () => /^(?:[0-9]|10)$/.test(value("pain")) ? "" : "Choose a whole number from 0 to 10.",
  comments: () => value("comments").length<=500 && !/[<>\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value("comments")) ? "" : "Use ordinary text, up to 500 characters; no angle brackets.",
  username: () => /^[A-Za-z_-][A-Za-z0-9_-]{4,19}$/.test(value("username")) ? "" : "Use 5–20 allowed characters; no starting digit or spaces.",
  password: () => {
    const p=value("password");
    if(p.length<8 || p.length>100) return "Use 8–100 characters.";
    if(!/[A-Z]/.test(p) || !/[a-z]/.test(p) || !/[0-9]/.test(p)) return "Include uppercase, lowercase and a digit.";
    if(p.toLowerCase()===value("username").toLowerCase()) return "Password must not equal your user ID.";
    return "";
  },
  confirmPassword: () => !value("confirmPassword") ? "Re-enter your password." : value("confirmPassword")===value("password") ? "" : "Passwords must match."
};
const touched=new Set();
let approved=false;
let reviewing=false;
const status=$("formStatus");
function displayError(id,message){
  $(id+"Error").textContent=message;
  const el=$(id);
  if(el) el.setAttribute("aria-invalid",String(Boolean(message)));
}
function validateField(id){const msg=validators[id]();displayError(id,msg);return msg;}
function setSubmit(allowed){approved=allowed;$("submitButton").hidden=!allowed;$("submitButton").disabled=!allowed;}
function normalize(id){
  if(id==="email") $(id).value=value(id).toLowerCase();
  if(id==="phone"){
    const original=value(id);
    // Only format permitted digits and separators; letters remain visible and fail validation.
    if(/^[0-9-]*$/.test(original)){
      const digits=original.replace(/-/g,"");
      $(id).value=digits.length<=3?digits:digits.length<=6?digits.slice(0,3)+"-"+digits.slice(3):digits.slice(0,3)+"-"+digits.slice(3,6)+"-"+digits.slice(6);
    }
  }
}
function updatePain(){const n=value("pain");$("painValue").textContent=n+" — "+(n==="0"?"None":n==="10"?"Severe":+n<=3?"Mild":+n<=6?"Moderate":"High");}
function completeValidation(){
  normalize("email");normalize("phone");updatePain();
  let errors=0;
  for(const id of Object.keys(validators)){touched.add(id);if(validateField(id)) errors++;}
  setSubmit(errors===0);
  status.textContent=errors?errors+" validation issue(s). Correct the highlighted fields and select Validate again.":"All checks passed. You may now submit.";
  status.className=errors?"bad":"good";
  return errors===0;
}
function renderReview(){
  const items=[
    ["First name","firstName"],["Middle initial","middleInitial"],["Last name","lastName"],
    ["Birth month","birthMonth"],["Birth day","birthDay"],["Birth year","birthYear"],
    ["Date of birth","birthDate",value("birthMonth")+"/"+value("birthDay")+"/"+value("birthYear")],
    ["Patient ID","patientId",value("patientId")?"•••••••••":"—"],
    ["Email","email"],["Phone","phone"],["Address 1","address1"],["Address 2","address2"],["City","city"],["State","state"],["ZIP","zip"],
    ["Conditions","conditions",chosen("conditions").join(", ")||"None selected"],
    ["Vaccination","vaccination",chosen("vaccination").join(", ")],["Pain level","pain"],["Comments","comments"],["User ID","username"],
    ["Password","password",value("password")?"••••••••":"—"],["Confirmation","confirmPassword",value("confirmPassword")?"••••••••":"—"]
  ];
  const table=document.createElement("table"); const head=table.createTHead().insertRow();
  for(const title of ["Field","Entered value","Check"]){const cell=document.createElement("th");cell.textContent=title;head.append(cell);}
  const body=table.createTBody();
  for(const [label,id,override] of items){
    const row=body.insertRow();const message=validators[id]();
    for(const [i,s] of [label,override??value(id),message||"OK"].entries()){
      const cell=row.insertCell();cell.textContent=s||"—";if(i===2)cell.className=message?"bad":"good";
    }
  }
  $("reviewData").replaceChildren(table);
}
function onEdit(event){
  const id=event.target.name||event.target.id;
  if(!validators[id])return;
  if(event.type==="input"||event.type==="change"){
    setSubmit(false);status.textContent="Changes made. Validate the form to unlock Submit.";status.className="";
  }
  if($(id) && id!=="conditions" && id!=="vaccination")normalize(id);
  touched.add(id);validateField(id);
  if(["birthMonth","birthDay","birthYear"].includes(id) && (touched.has("birthDate")||["birthMonth","birthDay","birthYear"].every(x=>value(x)!==""))){touched.add("birthDate");validateField("birthDate");}
  if(id==="password" || id==="username"){
    if(touched.has("password")||value("password"))validateField("password");
    if(touched.has("confirmPassword")||value("confirmPassword"))validateField("confirmPassword");
  }
  if(id==="pain")updatePain();
  if(reviewing)renderReview();
}
form.addEventListener("input",onEdit);
form.addEventListener("change",onEdit);
form.addEventListener("focusout",onEdit);
$("validateButton").addEventListener("click",()=>{completeValidation();if(reviewing)renderReview();});
$("reviewButton").addEventListener("click",()=>{reviewing=true;completeValidation();renderReview();});
form.addEventListener("submit",event=>{
  event.preventDefault(); // Never send patient details or passwords as query parameters.
  if(!approved){completeValidation();return;}
  if(completeValidation())location.assign("thankyou3.html");
});
form.addEventListener("reset",()=>{
  setSubmit(false);touched.clear();reviewing=false;
  for(const id of Object.keys(validators))displayError(id,"");
  $("reviewData").replaceChildren();status.textContent="Validate the form to unlock Submit.";status.className="";
  setTimeout(updatePain,0);
});
$("today").textContent=new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
updatePain();setSubmit(false);

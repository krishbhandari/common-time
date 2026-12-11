import { findOverlap, formatInZone, generateSlots } from "./time.js";
const $ = s => document.querySelector(s);
const zones = Intl.supportedValuesOf?.("timeZone") ?? ["UTC","America/Chicago","America/New_York","Europe/London","Asia/Kathmandu","Asia/Tokyo","Australia/Sydney"];
const escapeHtml = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function addPerson(data = {}) {
  const node = $("#person-template").content.firstElementChild.cloneNode(true);
  const zone = node.querySelector(".zone");
  zone.innerHTML = zones.map(z => `<option>${escapeHtml(z)}</option>`).join("");
  node.querySelector(".name").value = data.name ?? `Person ${document.querySelectorAll(".person").length + 1}`;
  zone.value = zones.includes(data.timeZone) ? data.timeZone : Intl.DateTimeFormat().resolvedOptions().timeZone;
  node.querySelector(".start").value = data.start ?? "09:00";
  node.querySelector(".end").value = data.end ?? "17:00";
  node.querySelector(".remove").addEventListener("click", () => { if (document.querySelectorAll(".person").length > 2) { node.remove(); renumber(); } });
  $("#people").append(node); renumber();
}
function renumber(){ document.querySelectorAll(".person legend").forEach((el,i)=>el.textContent=`Person ${i+1}`); }
function readState(){ return { date: $("#date").value, duration: Number($("#duration").value),
  people:[...document.querySelectorAll(".person")].map(el=>({name:el.querySelector(".name").value.trim(),timeZone:el.querySelector(".zone").value,start:el.querySelector(".start").value,end:el.querySelector(".end").value}))}; }
function render(event){ event?.preventDefault(); const state=readState(); const box=$("#results");
  try { const slots=generateSlots(findOverlap(state.people,state.date),state.duration,30);
    box.innerHTML = `<h2 id="results-title">Results</h2>` + (slots.length ? slots.map(slot=>`<article class="slot"><strong>${escapeHtml(formatInZone(slot.start,"UTC"))} – ${escapeHtml(formatInZone(slot.end,"UTC"))}</strong><ul>${state.people.map(p=>`<li>${escapeHtml(p.name)}: ${escapeHtml(formatInZone(slot.start,p.timeZone))}</li>`).join("")}</ul></article>`).join("") : "<p>No time fits everyone on that date. Try widening a window or choosing another day.</p>");
  } catch(e){ box.innerHTML=`<h2 id="results-title">Results</h2><p role="alert">${escapeHtml(e.message)}</p>`; } }
function encode(state){ const bytes=new TextEncoder().encode(JSON.stringify(state)); return btoa(String.fromCharCode(...bytes)).replaceAll("+","-").replaceAll("/","_").replaceAll("=",""); }
function decode(value){ value=value.replaceAll("-","+").replaceAll("_","/"); value+="=".repeat((4-value.length%4)%4); return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value),c=>c.charCodeAt(0)))); }
let initial=null; try{ if(location.hash.length>1) initial=decode(location.hash.slice(1)); }catch{}
$("#date").value=initial?.date ?? new Date().toISOString().slice(0,10); $("#duration").value=String(initial?.duration ?? 60);
(initial?.people?.length>=2 ? initial.people : [{name:"Chicago",timeZone:"America/Chicago"},{name:"London",timeZone:"Europe/London"}]).forEach(addPerson);
$("#add").addEventListener("click",()=>addPerson()); $("#planner").addEventListener("submit",render);
$("#share").addEventListener("click",async()=>{ const url=`${location.origin}${location.pathname}#${encode(readState())}`; await navigator.clipboard.writeText(url); $("#share").textContent="Share link copied"; setTimeout(()=>$("#share").textContent="Copy share link",1800); });
render();

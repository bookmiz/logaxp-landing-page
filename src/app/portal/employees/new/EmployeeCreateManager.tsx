"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, ChevronDown, Contact, Network, SlidersHorizontal, UserRound, UserRoundPlus } from "lucide-react";
import { useEmployeeManagement } from "@/logaxp/hooks/useEmployeeManagement";
import { useOrgStructure } from "@/logaxp/hooks/useOrgStructure";
import { EmployeeSelect } from "@/logaxp/components/lookups/EmployeeSelect";
import { toast } from "@/logaxp/components/ui/toast";
import { EMPLOYMENT_TYPE_VALUES, GENDER_VALUES, MARITAL_STATUS_VALUES, type CreateEmployeeDto, type EmploymentType, type Gender, type MaritalStatus } from "@/logaxp/lib/employee-management/employee-management.types";
import type { ListData } from "@/logaxp/lib/orgStructure/orgStructure.types";
import styles from "./create.module.css";

const initial = {
  firstName: "", lastName: "", middleName: "", preferredName: "", workEmail: "", workPhone: "",
  personalEmail: "", personalPhone: "", dob: "", gender: "", maritalStatus: "", employeeNumber: "",
  employmentType: "FULL_TIME", startDate: "", hireDate: "", probationEndDate: "",
  orgUnitId: "", locationId: "", positionId: "", costCenterId: "", notes: "", metadata: ""
};
type Key = keyof typeof initial;
const labels: Record<Key,string> = {
  firstName:"First name", lastName:"Last name", preferredName:"Preferred name", middleName:"Middle name",
  workEmail:"Work email", workPhone:"Work phone", personalEmail:"Personal email", personalPhone:"Personal phone",
  dob:"Date of birth", gender:"Gender", maritalStatus:"Marital status", employeeNumber:"Employee number",
  employmentType:"Employment type", startDate:"Start date", hireDate:"Hire date", probationEndDate:"Probation ends",
  orgUnitId:"Organization unit", locationId:"Location", positionId:"Position", costCenterId:"Cost center",
  notes:"Assignment notes", metadata:"Custom attributes"
};
const pretty = (v:string) => v.charAt(0) + v.slice(1).toLowerCase().replaceAll("_"," ");
type Option = {id:string; name?:string|null; code?:string|null; title?:string|null};
function options(data:ListData<Option>) {
  return Array.isArray(data) ? data : data.items;
}

export default function EmployeeCreateManager() {
  const router = useRouter();
  const { employees } = useEmployeeManagement();
  const { orgUnits, positions, locations, costCenters } = useOrgStructure();
  const [form, setForm] = React.useState(initial);
  const [manager, setManager] = React.useState("");
  const [managerName,setManagerName] = React.useState("");
  const [load, setLoad] = React.useState(0);
  const [lists, setLists] = React.useState<Partial<Record<Key,Option[] | null>>>({});
  const [busy, setBusy] = React.useState(false);
  const [failure, setFailure] = React.useState("");
  const [draft, setDraft] = React.useState<CreateEmployeeDto>();
  const review = React.useRef<HTMLDialogElement>(null);
  const dirty = !!manager || (Object.keys(initial) as Key[]).some(k=>form[k]!==initial[k]);

  React.useEffect(()=>{
    if (!dirty || busy) return;
    const warn = (event:BeforeUnloadEvent) => {event.preventDefault(); event.returnValue=true};
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty,busy]);

  React.useEffect(()=>{
    if(!load) return;
    let active = true;
    const filter = {includeDeleted:false};
    const fetchList = async (key:Key, request:Promise<{data:ListData<Option>}>)=>{
      try {
        const response = await request;
        const rows = options(response.data ?? response);
        if (!Array.isArray(rows)) throw Error();
        if(active) setLists(old=>({...old,[key]:rows}));
      } catch {
        if(active) setLists(old=>({...old,[key]:null}));
      }
    };
    void fetchList("orgUnitId",orgUnits.list(filter));
    void fetchList("positionId",positions.list(filter));
    void fetchList("locationId",locations.list(filter));
    void fetchList("costCenterId",costCenters.list(filter));
    return ()=>{active=false};
  },[load,orgUnits,positions,locations,costCenters]);

  function cancel(){
    if(!dirty || window.confirm("Discard this employee record?")) router.push("/portal/employees");
  }
  function control(key:Key){
    return {name:key,value:form[key],onChange:(event:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>)=>{
      event.target.setCustomValidity("");
      setForm({...form,[key]:event.target.value});
    }};
  }
  function field(key:Key,type="text"){
    const required = key==="firstName" || key==="lastName";
    return <label>{labels[key]}{required && <span> *</span>}
      <input {...control(key)} type={type} required={required} minLength={required?2:undefined}
        pattern={type==="tel" ? "[0-9+\\(\\)\\- .]{7,20}" : undefined}
        title={type==="tel"?"Use 7 to 20 characters including the area code.":undefined}
        max={key==="dob"?new Date().toLocaleDateString("sv-SE"):undefined}/>
    </label>;
  }
  function select(key:Key,choices?:readonly string[]){
    const rows=lists[key];
    return <label>{labels[key]}
      <select {...control(key)} disabled={!choices && !rows?.length}>
        {key!=="employmentType" && <option value="">{choices || rows?.length ? "Select" : rows===null?"Unavailable":rows?"No options yet":"Loading…"}</option>}
        {choices ? choices.map(x=><option key={x} value={x}>{pretty(x)}</option>) :
          rows?.map(x=><option key={x.id} value={x.id}>{x.title || x.name || x.code || "Untitled"}</option>)}
      </select>
    </label>;
  }
  const name = [form.firstName,form.lastName].map(x=>x.trim()).filter(Boolean).join(" ");
  const assigned = !!(manager || form.orgUnitId || form.locationId || form.positionId || form.costCenterId || form.notes.trim());
  function prepare(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    const node=event.currentTarget;
    const invalid=(key:Key,message:string)=>{
      const input=node.elements.namedItem(key) as HTMLInputElement;
      const parent=input.closest("details");
      if(parent) parent.open=true;
      input.setCustomValidity(message);
      input.reportValidity();
      input.addEventListener("input",()=>input.setCustomValidity(""),{once:true});
    };
    for(const key of ["firstName","lastName"] as const){
      if(form[key].trim().length<2) return invalid(key,"Enter at least two characters.");
    }
    if(form.startDate && form.probationEndDate && form.probationEndDate<form.startDate){
      return invalid("probationEndDate","Probation must end on or after the start date.");
    }
    let metadata: CreateEmployeeDto["metadata"];
    if(form.metadata.trim()){
      try{
        metadata=JSON.parse(form.metadata);
        if(!metadata || typeof metadata!=="object" || Array.isArray(metadata)) throw Error();
      }catch{return invalid("metadata","Use a JSON object or leave this blank.")}
    }
    const {firstName,lastName,employmentType,gender,maritalStatus,orgUnitId,locationId,positionId,costCenterId,notes,metadata:raw,...rest}=form;
    const optional=Object.fromEntries(Object.entries(rest).map(([k,v])=>[k,v.trim()]).filter(([,v])=>v));
    setDraft({...optional,firstName:firstName.trim(),lastName:lastName.trim(),employmentType:employmentType as EmploymentType,
      gender:(gender || undefined) as Gender|undefined,maritalStatus:(maritalStatus || undefined) as MaritalStatus|undefined,
      metadata:raw.trim()?metadata:undefined,
      primaryAssignment:assigned?{orgUnitId:orgUnitId||null,locationId:locationId||null,positionId:positionId||null,
        costCenterId:costCenterId||null,managerId:manager||null,notes:notes.trim()||null,isPrimary:true,
        effectiveFrom:form.startDate || form.hireDate || undefined}:undefined});
    setFailure("");
    review.current?.showModal();
  }
  async function save(){
    if(!draft || busy) return;
    setBusy(true);
    setFailure("");
    try {
      const result=await employees.create(draft);
      const created=result.data ?? result;
      const id="id" in created ? created.id : null;
      toast.success("Employee added");
      router.replace(id ? "/portal/employees/"+id : "/portal/employees");
    }catch{
      setBusy(false);
      setFailure("We couldn’t save this record. Check the employee number and email for duplicates, then try again.");
    }
  }

  return <div className={styles.page}>
    <button className={styles.back} onClick={cancel}><ArrowLeft size={16}/> Employees</button>
    <header><h1>Add employee</h1><p>Start with a first and last name. You can complete the rest later.</p></header>
    <form autoComplete="off" onSubmit={prepare} onInvalidCapture={event=>{
      const section=(event.target as HTMLElement).closest("details");
      if(section) section.open=true;
    }} onInput={event=>{
      if((event.target as HTMLInputElement).name==="startDate") event.currentTarget.querySelector<HTMLInputElement>("[name=probationEndDate]")?.setCustomValidity("");
    }}>
      <div className={styles.sections}>
        <section>
          <h2><UserRound/>Employee profile</h2>
          <div className={styles.grid}>{field("firstName")}{field("lastName")}{field("workEmail","email")}{field("workPhone","tel")}</div>
        </section>
        <section>
          <h2><BriefcaseBusiness/>Employment</h2>
          <div className={styles.grid}>{select("employmentType",EMPLOYMENT_TYPE_VALUES)}{field("employeeNumber")}{field("startDate","date")}{field("hireDate","date")}{field("probationEndDate","date")}</div>
        </section>
        <details onToggle={e=>{if(e.currentTarget.open && !load)setLoad(1)}}>
          <summary><Network/>Team and manager<ChevronDown/></summary>
          {Object.values(lists).includes(null) && <p role="alert">Some lists are unavailable. <button type="button" onClick={()=>setLoad(load+1)}>Retry</button></p>}
          <div className={styles.grid}>{select("orgUnitId")}{select("positionId")}{select("locationId")}{select("costCenterId")}
            {load>0 && <EmployeeSelect label="Manager" value={manager} onChange={setManager} onPick={person=>setManagerName(person ? [person.firstName,person.lastName].filter(Boolean).join(" ") : "")} placeholder="Search employees"/>}
            <label>{labels.notes}<textarea {...control("notes")} rows={2}/></label>
          </div>
          <p>Leave this section empty to add a team assignment later.</p>
        </details>
        <details>
          <summary><Contact/>Personal details<ChevronDown/></summary>
          <div className={styles.grid}>{field("middleName")}{field("preferredName")}{field("personalEmail","email")}{field("personalPhone","tel")}{field("dob","date")}{select("gender",GENDER_VALUES)}{select("maritalStatus",MARITAL_STATUS_VALUES)}</div>
        </details>
        <details>
          <summary><SlidersHorizontal/>Advanced options<ChevronDown/></summary>
          <label>Custom attributes (JSON object)<textarea {...control("metadata")} rows={4} placeholder={'{"region":"West"}'}/></label>
        </details>
      </div>
      <aside>
        <div className={styles.preview}>
          <div className={styles.avatar}>{(form.firstName.trim()[0]||"")+(form.lastName.trim()[0]||"") || <UserRoundPlus size={27}/>}</div>
          <h2>{name || "New employee"}</h2>
          <p>{pretty(form.employmentType)}{form.employeeNumber.trim() && " · "+form.employeeNumber.trim()}</p>
          {form.workEmail && <p>{form.workEmail}</p>}
          {form.startDate && <p>Starts {new Date(form.startDate+"T00:00:00").toLocaleDateString("en",{dateStyle:"medium"})}</p>}
        </div>
        <div className={styles.actions}>
          <p>Creating a record won’t send an invitation. Manage sign-in access separately.</p>
          <button type="submit" className={styles.primary}>Review employee <ArrowRight size={17}/></button>
          <button type="button" onClick={cancel}>Cancel</button>
        </div>
      </aside>
    </form>
    <dialog ref={review} aria-labelledby="review-title" onCancel={e=>{if(busy)e.preventDefault()}}>
      <h2 id="review-title">Review employee</h2>
      <dl>{(Object.keys(labels) as Key[]).filter(key=>form[key].trim()).map(key=>{
        const choice=lists[key]?.find(x=>x.id===form[key]);
        return <div key={key}><dt>{labels[key]}</dt><dd>{choice?.title || choice?.name || choice?.code || (["employmentType","gender","maritalStatus"].includes(key)?pretty(form[key]):form[key])}</dd></div>;
      })}{manager && <div><dt>Manager</dt><dd>{managerName || "Selected manager"}</dd></div>}</dl>
      {failure && <p role="alert">{failure}</p>}
      <footer><button disabled={busy} onClick={()=>review.current?.close()}>Edit details</button>
      <button className={styles.primary} disabled={busy} onClick={save}>{busy?"Saving…":"Add employee"}</button></footer>
    </dialog>
  </div>;
}

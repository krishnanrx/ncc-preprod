import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import path from "path";
import bcrypt from "bcryptjs";

config({ path: path.join(process.cwd(), ".env") });

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL or DIRECT_URL env var is required");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  console.log("🧹 Clearing existing data...");

  // Delete in dependency order
  await prisma.auditLog.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.userSession.deleteMany();
  await prisma.ticketResponse.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.message.deleteMany();
  await prisma.leavePlan.deleteMany();
  await prisma.leaveApplication.deleteMany();
  await prisma.chargeHandover.deleteMany();
  await prisma.campBudget.deleteMany();
  await prisma.camp.deleteMany();
  await prisma.anoCto.deleteMany();
  await prisma.institution.deleteMany();
  await prisma.fundExpenditure.deleteMany();
  await prisma.fundDistribution.deleteMany();
  await prisma.fundDemand.deleteMany();
  await prisma.fundAllotment.deleteMany();
  await prisma.vehMovSanc.deleteMany();
  await prisma.cHTDemand.deleteMany();
  await prisma.gCITDRequisition.deleteMany();
  await prisma.tDRequisition.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.vehicleType.deleteMany();
  await prisma.tRRule.deleteMany();
  await prisma.codeHead.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.rank.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.member.deleteMany();

  console.log("✅ Cleared. Seeding...");

  // ── Master: Units ──────────────────────────────────────────────────────────
  await prisma.unit.createMany({
    data: [
      { name: "1 NCC BN",   group: "Kovai Group", location: "Coimbatore", co: "Lt Col Arjun Sharma" },
      { name: "2 NCC BN",   group: "Kovai Group", location: "Tiruppur",   co: "Lt Col Pradeep Singh" },
      { name: "3 NCC BN",   group: "Kovai Group", location: "Erode",      co: "Lt Col Suresh Nair" },
      { name: "4 NCC BN",   group: "Kovai Group", location: "Salem",      co: "Lt Col Anand Kumar" },
      { name: "5 NCC BN",   group: "Kovai Group", location: "Ooty",       co: "Lt Col Vijay Menon" },
      { name: "Naval Unit", group: "Kovai Group", location: "Coimbatore" },
      { name: "Air Sqn",    group: "Kovai Group", location: "Coimbatore" },
      { name: "GHQ",        group: "Kovai Group", location: "Coimbatore" },
    ],
  });

  // ── Master: Code Heads ─────────────────────────────────────────────────────
  await prisma.codeHead.createMany({
    data: [
      { code: "T&T",    description: "Travel & Transport",          category: "Movement" },
      { code: "CATC",   description: "Combined Annual Training Camp", category: "Camp" },
      { code: "ATC",    description: "Annual Training Camp",         category: "Camp" },
      { code: "RDC",    description: "Republic Day Camp",            category: "Camp" },
      { code: "TSC",    description: "Thal Sainik Camp",             category: "Camp" },
      { code: "STORES", description: "Stores & Equipment",           category: "Admin" },
      { code: "MISC",   description: "Miscellaneous",                category: "Admin" },
      { code: "TRNG",   description: "Training Expenses",            category: "Training" },
    ],
  });

  // ── Master: TR Rules ───────────────────────────────────────────────────────
  await prisma.tRRule.createMany({
    data: [
      { ruleNo: "Rule 45", description: "Travel by rail — Officers",  category: "Rail" },
      { ruleNo: "Rule 47", description: "Travel by road — Officers",  category: "Road" },
      { ruleNo: "Rule 51", description: "Travel by air — Officers",   category: "Air" },
      { ruleNo: "Rule 60", description: "GCI travel by rail",         category: "Rail" },
      { ruleNo: "Rule 62", description: "GCI travel by road",         category: "Road" },
    ],
  });

  // ── Master: Vehicle Types ──────────────────────────────────────────────────
  await prisma.vehicleType.createMany({
    data: [
      { code: "BOLERO", name: "Mahindra Bolero", category: "Light" },
      { code: "GYPSY",  name: "Gypsy",           category: "Light" },
      { code: "407",    name: "Tata 407",         category: "Medium" },
      { code: "BUS",    name: "Bus",              category: "Heavy" },
      { code: "AMB",    name: "Ambulance",        category: "Special" },
      { code: "MOTO",   name: "Motorcycle",       category: "Light" },
    ],
  });

  // ── Master: Ranks ──────────────────────────────────────────────────────────
  await prisma.rank.createMany({
    data: [
      { code: "Col",     name: "Colonel",           category: "Officer", order: 1 },
      { code: "Lt Col",  name: "Lieutenant Colonel", category: "Officer", order: 2 },
      { code: "Maj",     name: "Major",              category: "Officer", order: 3 },
      { code: "Capt",    name: "Captain",            category: "Officer", order: 4 },
      { code: "Lt",      name: "Lieutenant",         category: "Officer", order: 5 },
      { code: "Sub Maj", name: "Subedar Major",      category: "JCO",    order: 6 },
      { code: "Sub",     name: "Subedar",            category: "JCO",    order: 7 },
      { code: "Nb Sub",  name: "Naib Subedar",       category: "JCO",    order: 8 },
    ],
  });

  // ── Master: Branches ───────────────────────────────────────────────────────
  await prisma.branch.createMany({
    data: [
      { code: "ARMY", name: "Army Wing" },
      { code: "NAVY", name: "Naval Wing" },
      { code: "AIR",  name: "Air Wing" },
    ],
  });

  // ── Members ────────────────────────────────────────────────────────────────
  const hash = await bcrypt.hash("Pass@1234", 10);
  await prisma.member.createMany({
    data: [
      { username: "capt.arjun",   password: hash, name: "Arjun Sharma",  rank: "Capt",   unit: "1 NCC BN",   appointment: "Adjutant",          role: "CO",     status: "Active" },
      { username: "lt.priya",     password: hash, name: "Priya Menon",   rank: "Lt",     unit: "2 NCC BN",   appointment: "QM",                role: "Viewer", status: "Active" },
      { username: "maj.vikram",   password: hash, name: "Vikram Nair",   rank: "Maj",    unit: "3 NCC BN",   appointment: "CO",                role: "CO",     status: "Active" },
      { username: "lt.anand",     password: hash, name: "Anand Kumar",   rank: "Lt",     unit: "4 NCC BN",   appointment: "Training Officer",  role: "Viewer", status: "Active" },
      { username: "capt.kavitha", password: hash, name: "Kavitha Devi",  rank: "Capt",   unit: "Naval Unit", appointment: "OC",                role: "CO",     status: "Active" },
      { username: "lt.suresh",    password: hash, name: "Suresh Babu",   rank: "Lt",     unit: "Air Sqn",    appointment: "Adjutant",          role: "Viewer", status: "Inactive" },
    ],
  });

  // ── TD Requisitions ────────────────────────────────────────────────────────
  const now = new Date();
  const d = (offset: number) => new Date(now.getTime() + offset * 86400000);

  await prisma.tDRequisition.createMany({
    data: [
      {
        name: "Capt Arjun Sharma", appointment: "Adjutant",
        fromUnit: "1 NCC BN", toUnit: "GHQ Kovai",
        dateFrom: d(-5), dateTo: d(-3), purpose: "Annual Admin Inspection", trRule: "Rule 45",
        coOcRemark: "Approved", coOcBy: "Maj Vikram Nair (CO)", coOcAt: d(-6),
        supdt: "Approved",      supdtBy: "Col Rajesh Kumar (Admin)", supdtAt: d(-6),
        aoAction: "Sanctioned", aoBy: "Maj Suresh Nair (AO)", aoAt: d(-5),
        cdrStatus: "Completed", cdrBy: "Col Rajesh Kumar (Admin)", cdrAt: d(-4),
        status: "Completed",
      },
      {
        name: "Lt Priya Menon", appointment: "QM",
        fromUnit: "2 NCC BN", toUnit: "State HQ",
        dateFrom: d(5), dateTo: d(6), purpose: "Stores Audit", trRule: "Rule 47",
        coOcRemark: "Approved", coOcBy: "Maj Vikram Nair (CO)", coOcAt: d(-1),
        status: "Pending", cdrStatus: "Pending",
      },
      {
        name: "Maj Vikram Nair", appointment: "CO",
        fromUnit: "3 NCC BN", toUnit: "Kovai GQ",
        dateFrom: d(10), dateTo: d(12), purpose: "Commanding Officers Conference", trRule: "Rule 45",
        coOcRemark: "Rejected — Insufficient notice", coOcBy: "Col Rajesh Kumar (Admin)", coOcAt: d(-2),
        status: "Disposed", cdrStatus: "Disposed",
      },
    ],
  });

  // ── GCI TD Requisitions ────────────────────────────────────────────────────
  await prisma.gCITDRequisition.createMany({
    data: [
      {
        rkName: "Sub Maj Rajan", appointment: "GCI",
        fromUnit: "1 NCC BN", toUnit: "State HQ",
        dateFrom: d(-2), dateTo: d(-1), nature: "Training", travelType: "Rail",
        authority: "CO", sanctionLevel: "Gp Cdr",
        aoApproval: "Approved", coOcApproval: "Approved",
        gpSupdtApproval: "Approved", gpAoApproval: "Approved", gpCdrApproval: "Approved",
        status: "Completed",
      },
      {
        rkName: "Nb Sub Mohan", appointment: "GCI",
        fromUnit: "2 NCC BN", toUnit: "Kovai GQ",
        dateFrom: d(3), dateTo: d(4), nature: "Admin", travelType: "Road",
        authority: "OC", sanctionLevel: "CO",
        aoApproval: "Rejected — Not in training schedule",
        status: "Pending",
      },
    ],
  });

  // ── CHT Demands ────────────────────────────────────────────────────────────
  await prisma.cHTDemand.createMany({
    data: [
      {
        indentNo: "IND/2026/001", vehicleType: "Mahindra Bolero",
        dateRequired: d(1), timeRequired: "08:00",
        locationFrom: "Kovai GQ", destination: "Airport", duration: "3 hours",
        demandFor: "Gp Cdr", demandType: "Personnel",
        purpose: "VIP pickup", reason: "Official duty",
        expectedExpenditure: 500, budgetHead: "T&T",
        name: "Capt Suresh", appointment: "ADC", status: "Completed",
      },
      {
        indentNo: "IND/2026/002", vehicleType: "Tata 407",
        dateRequired: d(5), timeRequired: "10:00",
        locationFrom: "Kovai GQ", destination: "Stores Depot", duration: "5 hours",
        demandFor: "QM", demandType: "Stores",
        purpose: "Stores collection", reason: "Annual indent",
        expectedExpenditure: 800, budgetHead: "STORES",
        name: "Lt Anand", appointment: "QM", status: "Pending",
      },
    ],
  });

  // ── Veh Mov Sanc ───────────────────────────────────────────────────────────
  await prisma.vehMovSanc.createMany({
    data: [
      {
        vehType: "Mahindra Bolero", baNumber: "BA-1234567",
        onwardDepartDate: d(1), onwardArrDate: new Date(d(1).getTime() + 2 * 3600000),
        returnDepartDate: new Date(d(1).getTime() + 8 * 3600000), returnArrDate: new Date(d(1).getTime() + 10 * 3600000),
        startLocation: "Kovai GQ", destination: "Coimbatore Airport",
        distanceKm: 120, kmRunInCY: 8500, totalKmRun: 45000, currentKmpl: 12.5,
        demandFor: "Gp Cdr", moveType: "Conveyance",
        purpose: "Conveyance of offr to airport", status: "Completed",
      },
    ],
  });

  // ── Camps ──────────────────────────────────────────────────────────────────
  const camp1 = await prisma.camp.create({
    data: {
      campType: "CATC", catcNo: "CATC-01/2026", location: "Coimbatore",
      govtCadets: 80, sfCadets: 40, fsfsCadets: 20,
      govtAno: 4, sfAno: 2, fsfsAno: 1,
      dateFrom: d(20), dateTo: d(33),
      details: "Annual CATC for Kovai Group", status: "Upcoming",
    },
  });
  const camp2 = await prisma.camp.create({
    data: {
      campType: "ATC", catcNo: "ATC-02/2026", location: "Ooty",
      govtCadets: 60, sfCadets: 30, fsfsCadets: 10,
      govtAno: 3, sfAno: 1, fsfsAno: 1,
      dateFrom: d(-15), dateTo: d(-5),
      details: "Adventure Training Camp", status: "Completed",
    },
  });

  // ── Camp Budgets ───────────────────────────────────────────────────────────
  await prisma.campBudget.createMany({
    data: [
      {
        campId: camp1.id, unit: "1 NCC BN", amount: 125000,
        supdtApproval: "Approved", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-3),
        aoApproval: "Approved",   aoApprovalBy: "Maj Suresh Nair (AO)",         aoApprovalAt: d(-2),
        status: "Pending",
      },
      {
        campId: camp2.id, unit: "2 NCC BN", amount: 98000,
        supdtApproval: "Approved", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-20),
        aoApproval: "Approved",   aoApprovalBy: "Maj Suresh Nair (AO)",         aoApprovalAt: d(-19),
        cdrApproval: "Approved",  cdrApprovalBy: "Col Rajesh Kumar (Admin)",    cdrApprovalAt: d(-18),
        status: "Completed",
      },
    ],
  });

  // ── Institutions ───────────────────────────────────────────────────────────
  const inst1 = await prisma.institution.create({
    data: {
      unit: "1 NCC BN", group: "Kovai Group",
      name: "PSG College of Technology", type: "SF",
      latitude: 11.0238, longitude: 77.0003,
      govtVacancy: 0, sfVacancy: 30, fsfsVacancy: 0, totalVacancy: 30,
    },
  });
  const inst2 = await prisma.institution.create({
    data: {
      unit: "2 NCC BN", group: "Kovai Group",
      name: "Government Arts College", type: "Govt",
      latitude: 11.0168, longitude: 76.9558,
      govtVacancy: 50, sfVacancy: 0, fsfsVacancy: 0, totalVacancy: 50,
    },
  });

  // ── ANO / CTOs ─────────────────────────────────────────────────────────────
  await prisma.anoCto.createMany({
    data: [
      { institutionId: inst1.id, category: "ANO", number: "IC-12345", rank: "Capt", name: "Capt Ramesh Kumar", mobile: "9876543210", unit: "1 NCC BN" },
      { institutionId: inst2.id, category: "CTO", number: "CTO-001",  rank: "Lt",   name: "Lt Kavitha Devi",   mobile: "9876543211", unit: "2 NCC BN" },
    ],
  });

  // ── Fund Allotments ────────────────────────────────────────────────────────
  const allot1 = await prisma.fundAllotment.create({
    data: { codeHead: "T&T", dateAllotted: d(-30), amount: 500000, remarks: "Annual T&T allotment", createdBy: "HQ" },
  });
  const allot2 = await prisma.fundAllotment.create({
    data: { codeHead: "CATC", dateAllotted: d(-25), amount: 800000, remarks: "CATC 2026 allotment", createdBy: "HQ" },
  });

  // ── Fund Distributions ─────────────────────────────────────────────────────
  await prisma.fundDistribution.createMany({
    data: [
      {
        allotmentId: allot1.id, unit: "1 NCC BN", codeHead: "T&T", amount: 80000,
        distributedBy: "HQ",
        supdtApproval: "Approved", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-28),
        aoApproval: "Approved",   aoApprovalBy: "Maj Suresh Nair (AO)",         aoApprovalAt: d(-27),
        cdrApproval: "Approved",  cdrApprovalBy: "Col Rajesh Kumar (Admin)",    cdrApprovalAt: d(-26),
        status: "Approved",
      },
      {
        allotmentId: allot1.id, unit: "2 NCC BN", codeHead: "T&T", amount: 75000,
        distributedBy: "HQ",
        supdtApproval: "Approved", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-28),
        aoApproval: "Rejected — Exceeds unit ceiling", aoApprovalBy: "Maj Suresh Nair (AO)", aoApprovalAt: d(-27),
        status: "Pending",
      },
      {
        allotmentId: allot2.id, unit: "1 NCC BN", codeHead: "CATC", amount: 125000,
        distributedBy: "HQ", status: "Pending",
      },
    ],
  });

  // ── Fund Demands ───────────────────────────────────────────────────────────
  await prisma.fundDemand.createMany({
    data: [
      {
        unit: "1 NCC BN", codeHead: "T&T", amount: 45000, purpose: "Annual TD expenses",
        coApproval: "Approved",   coApprovalBy: "Lt Col Arjun Sharma (CO)",    coApprovalAt: d(-10),
        supdtApproval: "Approved", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-9),
        soApproval: "Approved",   soApprovalBy: "Maj Suresh Nair (AO)",         soApprovalAt: d(-8),
        cdrApproval: "Approved",  cdrApprovalBy: "Col Rajesh Kumar (Admin)",    cdrApprovalAt: d(-7),
        status: "Approved",
      },
      {
        unit: "3 NCC BN", codeHead: "STORES", amount: 28000, purpose: "Stores procurement Q1",
        coApproval: "Approved",   coApprovalBy: "Lt Col Suresh Nair (CO)", coApprovalAt: d(-5),
        supdtApproval: "Rejected — Budget exhausted", supdtApprovalBy: "Col Rajesh Kumar (Admin)", supdtApprovalAt: d(-4),
        status: "Pending",
      },
    ],
  });

  // ── Fund Expenditures ──────────────────────────────────────────────────────
  await prisma.fundExpenditure.createMany({
    data: [
      { unit: "1 NCC BN", codeHead: "T&T",  date: d(-8), amountSpent: 12500, typeOfBooking: "Cash", itemsPurchased: "Fuel & toll charges", enteredBy: "1 NCC BN" },
      { unit: "2 NCC BN", codeHead: "CATC", date: d(-3), amountSpent: 45000, typeOfBooking: "Cheque", itemsPurchased: "Camp rations & stores", enteredBy: "2 NCC BN" },
    ],
  });

  // ── Leave Applications ─────────────────────────────────────────────────────
  await prisma.leaveApplication.createMany({
    data: [
      {
        officerName: "Capt Arjun Sharma", appointment: "Adjutant", unit: "1 NCC BN",
        leaveType: "AL", dateFrom: d(15), dateTo: d(22),
        alAvailable: 30, clAvailable: 8, rhAvailable: 2,
        dutyArrangement: "Lt Priya Menon", offrsRemaining: 3,
        addressDuringLeave: "12, Anna Nagar, Chennai",
        coApproval: "Approved", coApprovalBy: "Maj Vikram Nair (CO)", coApprovalAt: d(-1),
        status: "Disposed",
      },
      {
        officerName: "Lt Priya Menon", appointment: "QM", unit: "2 NCC BN",
        leaveType: "CL", dateFrom: d(3), dateTo: d(5),
        alAvailable: 25, clAvailable: 10, rhAvailable: 2,
        dutyArrangement: "Lt Anand Kumar", offrsRemaining: 2,
        addressDuringLeave: "45, RS Puram, Coimbatore",
        coApproval: "Rejected — Operational commitment", coApprovalBy: "Maj Vikram Nair (CO)", coApprovalAt: d(-2),
        status: "Pending",
      },
    ],
  });

  // ── Leave Plans ────────────────────────────────────────────────────────────
  await prisma.leavePlan.createMany({
    data: [
      { officerName: "Capt Arjun Sharma", unit: "1 NCC BN", leaveType: "AL", choiceNo: 1, dateFrom: d(15), dateTo: d(22) },
      { officerName: "Lt Priya Menon",    unit: "2 NCC BN", leaveType: "CL", choiceNo: 1, dateFrom: d(3),  dateTo: d(5) },
      { officerName: "Maj Vikram Nair",   unit: "3 NCC BN", leaveType: "AL", choiceNo: 1, dateFrom: d(30), dateTo: d(44) },
    ],
  });

  // ── Charge Handovers ───────────────────────────────────────────────────────
  await prisma.chargeHandover.createMany({
    data: [
      { fromAppt: "CO", toAppt: "Adjt", transferDate: d(15), reason: "Annual Leave", approvedBy: "Col Rajesh Kumar", status: "Requested" },
      { fromAppt: "QM", toAppt: "Trg Offr", transferDate: d(-10), reason: "Course", approvedBy: "Col Rajesh Kumar", status: "Archived" },
    ],
  });

  // ── Audit Logs ─────────────────────────────────────────────────────────────
  await prisma.auditLog.createMany({
    data: [
      { actor: "admin",       actorRole: "Admin",  action: "LOGIN",   module: "Auth",            detail: "Login from 192.168.1.1",                              ip: "192.168.1.1", createdAt: d(-5) },
      { actor: "admin",       actorRole: "Admin",  action: "CREATE",  module: "TDRequisition",   detail: "TD request created for Capt Arjun Sharma",            ip: "192.168.1.1", createdAt: d(-5) },
      { actor: "ao",          actorRole: "AO",     action: "APPROVE", module: "FundDemand",      detail: "Fund demand approved for 1 NCC BN ₹45000",            ip: "192.168.1.2", createdAt: d(-7) },
      { actor: "co",          actorRole: "CO",     action: "APPROVE", module: "LeaveApplication",detail: "Leave approved for Capt Arjun Sharma",                ip: "192.168.1.3", createdAt: d(-1) },
      { actor: "co",          actorRole: "CO",     action: "REJECT",  module: "LeaveApplication",detail: "Leave rejected — Operational commitment: Lt Priya Menon", ip: "192.168.1.3", createdAt: d(-2) },
      { actor: "admin",       actorRole: "Admin",  action: "UPDATE",  module: "Member",          detail: "Member Arjun Sharma status set to Active",            ip: "192.168.1.1", createdAt: d(-3) },
      { actor: "ao",          actorRole: "AO",     action: "CREATE",  module: "FundDistribution",detail: "Fund distributed to 1 NCC BN ₹80000",                 ip: "192.168.1.2", createdAt: d(-26) },
      { actor: "ao",          actorRole: "AO",     action: "REJECT",  module: "FundDistribution",detail: "Fund distribution rejected — Exceeds unit ceiling: 2 NCC BN", ip: "192.168.1.2", createdAt: d(-27) },
      { actor: "admin",       actorRole: "Admin",  action: "APPROVE", module: "ChargeHandover",  detail: "Charge handover CO → Adjt approved",                  ip: "192.168.1.1", createdAt: d(-4) },
      { actor: "capt.arjun",  actorRole: "CO",     action: "CREATE",  module: "TDRequisition",   detail: "TD request created for Lt Priya Menon",               ip: "192.168.1.4", createdAt: d(-1) },
    ],
  });

  console.log("✅ Seed complete — clean data loaded");
}

main().catch(console.error).finally(() => prisma.$disconnect());

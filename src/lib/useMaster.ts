"use client";
import { useEffect, useState } from "react";

interface Unit { id: string; name: string; active: boolean }
interface TRRule { id: string; ruleNo: string; description: string; active: boolean }
interface Vehicle { id: string; baNumber: string; type: string; unit: string }
interface CodeHead { id: string; code: string; description: string; active: boolean }
interface Rank { id: string; code: string; name: string; active: boolean }

export function useUnits() {
  const [units, setUnits] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/master/units")
      .then(r => r.json())
      .then(j => setUnits((j.data as Unit[]).filter(u => u.active).map(u => u.name)));
  }, []);
  return units;
}

export function useTRRules() {
  const [rules, setRules] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/master/tr-rules")
      .then(r => r.json())
      .then(j => setRules((j.data as TRRule[]).filter(r => r.active).map(r => r.ruleNo)));
  }, []);
  return rules;
}

export function useVehicleNumbers() {
  const [vehicles, setVehicles] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/master/vehicles")
      .then(r => r.json())
      .then(j => setVehicles((j.data as Vehicle[]).map(v => v.baNumber)));
  }, []);
  return vehicles;
}

export function useCodeHeads() {
  const [heads, setHeads] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/master/code-heads")
      .then(r => r.json())
      .then(j => setHeads((j.data as CodeHead[]).filter(c => c.active).map(c => c.description)));
  }, []);
  return heads;
}

export function useRanks() {
  const [ranks, setRanks] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/master/ranks")
      .then(r => r.json())
      .then(j => setRanks((j.data as Rank[]).filter(r => r.active).map(r => r.code)));
  }, []);
  return ranks;
}

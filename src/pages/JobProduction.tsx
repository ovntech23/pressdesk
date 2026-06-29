import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Pill } from '../components/UI/Pill';
import { Regmark, DynamicIcon } from '../components/Layout';

const TAB_COLOR: Record<string, string> = {
  "New": "#9CA3AF", "Awaiting Design": "#9CA3AF", "Design in Progress": "#E2962F",
  "Awaiting Approval": "#E2962F", "Approved": "#2D3A8C", "Printing": "#2D3A8C",
  "Cutting": "#2D3A8C", "Finishing": "#E2962F", "Ready for Pickup": "#2B9C82", "Delivered": "#2B9C82",
};

export const JobProduction: React.FC = () => {
  const { state, updateJobStatus, addJob, isDelayed } = useApp();
  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [activeDragOverStage, setActiveDragOverStage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [customer, setCustomer] = useState('');
  const [title, setTitle] = useState('');
  const [specs, setSpecs] = useState('');
  const [staff, setStaff] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [deadline, setDeadline] = useState('');

  const onDragStart = (e: React.DragEvent, jobId: string) => {
    setDraggedJobId(jobId);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    setActiveDragOverStage(stage);
  };

  const onDragLeave = () => {
    setActiveDragOverStage(null);
  };

  const onDrop = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    setActiveDragOverStage(null);
    if (draggedJobId) {
      updateJobStatus(draggedJobId, stage);
      setDraggedJobId(null);
    }
  };

  const openNewJobModal = () => {
    if (state.customers.length > 0) setCustomer(state.customers[0].name);
    if (state.staff.length > 0) setStaff(state.staff[0].name);
    setIsModalOpen(true);
  };

  const closeNewJobModal = () => {
    setIsModalOpen(false);
    setTitle('');
    setSpecs('');
    setDeadline('');
    setPriority('Medium');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addJob({
      customer,
      title,
      specs,
      staff,
      priority,
      deadline,
      status: "New"
    });
    closeNewJobModal();
  };

  const jobsByStage = (stage: string) => {
    return state.jobs.filter(j => j.status === stage);
  };

  return (
    <main className="p-7">
      <div className="flex items-center justify-between mb-4">
        <div className="eyebrow">
          <Regmark className="regmark" style={{ width: 12, height: 12 }} />
          10-stage production workflow · drag tickets between stages
        </div>
        <button className="btn btn-primary" onClick={openNewJobModal}>
          <DynamicIcon name="plus" style={{ width: 14, height: 14 }} />
          New Job
        </button>
      </div>

      <div id="kanban-board" className="flex gap-4 overflow-x-auto pb-4" style={{ alignItems: 'flex-start' }}>
        {state.jobStages.map(stage => {
          const stageJobs = jobsByStage(stage);
          const isDragOver = activeDragOverStage === stage;
          return (
            <div className="kanban-col" key={stage}>
              <div className="kanban-col-head">
                <span>{stage}</span>
                <span>{stageJobs.length}</span>
              </div>
              <div
                className={`kanban-drop ${isDragOver ? 'drag-over' : ''}`}
                data-stage={stage}
                onDragOver={(e) => onDragOver(e, stage)}
                onDragLeave={onDragLeave}
                onDrop={(e) => onDrop(e, stage)}
                style={{ minHeight: 400 }}
              >
                {stageJobs.map(job => {
                  const delayed = isDelayed(job);
                  return (
                    <div
                      className="ticket"
                      draggable
                      onDragStart={(e) => onDragStart(e, job.id)}
                      key={job.id}
                    >
                      <div className="tab" style={{ background: TAB_COLOR[job.status] || '#9CA3AF' }}></div>
                      <div className="job-id">
                        {job.id} {delayed && <span style={{ color: '#D6455C' }}> · DELAYED</span>}
                      </div>
                      <div className="job-title">{job.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{job.customer}</div>
                      <div className="job-meta mt-2">
                        <span className="font-mono">{job.deadline}</span>
                        <Pill status={job.priority} />
                      </div>
                      <div className="text-xs text-slate-400 mt-2">{job.staff}</div>
                    </div>
                  );
                })}
                {stageJobs.length === 0 && (
                  <div className="text-xs text-slate-400 italic px-2 py-3 text-center border border-dashed border-line rounded">
                    No jobs
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Job Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-display font-extrabold text-lg">New Job</div>
              <button onClick={closeNewJobModal} className="text-slate-500 hover:text-slate-700">
                <DynamicIcon name="x" style={{ width: 18, height: 18 }} />
              </button>
            </div>
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs font-semibold text-slate-500">Customer</label>
                <select
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                >
                  {state.customers.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Job Title / Description</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                  placeholder="e.g. 6x roll-up banners"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Specifications</label>
                <textarea
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  rows={2}
                  placeholder="Sizes, materials, finish…"
                ></textarea>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500">Assigned Staff</label>
                  <select
                    value={staff}
                    onChange={(e) => setStaff(e.target.value)}
                    className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  >
                    {state.staff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full border border-line rounded px-3 py-2 text-sm mt-1"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="btn btn-ghost" onClick={closeNewJobModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default JobProduction;

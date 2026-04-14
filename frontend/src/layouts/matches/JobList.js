import { useNavigate } from "react-router-dom";

const JobList = ({ jobs }) => {
  const navigate = useNavigate();

  return (
    <div>
      {jobs.map((job) => (
        <div key={job.id}>
          <h3>{job.title} at {job.company_name}</h3>
          <button
            onClick={() => navigate("/matches", { state: { jobId: job.id } })}
          >
            View Matches
          </button>
        </div>
      ))}
    </div>
  );
};
export default JobList;
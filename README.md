<div align="center">

# Do We Need Agents at Test Time?<br>Rethinking Agentic Vision-and-Language Navigation

**Liwei Zhu**<sup>1</sup>, **Sen Wang**<sup>1,†</sup>, **Leyan Zhou**<sup>1</sup>, **Yunfei Bao**<sup>1</sup>, **Miao Kang**<sup>1</sup>, **Jie Wang**<sup>2</sup>, **Sanping Zhou**<sup>1,*</sup>

<sup>1</sup>Institute of Artificial Intelligence and Robotics, Xi'an Jiaotong University<br>
<sup>2</sup>University of Science and Technology of China<br>
<sup>†</sup>Project leader &nbsp;·&nbsp; <sup>*</sup>Corresponding author

[![Project Page](https://img.shields.io/badge/Project%20Page-A2G-059669?style=for-the-badge)](https://Liwei-Zhu.github.io/A2G/)
[![arXiv](https://img.shields.io/badge/arXiv-2612.49133-B31B1B?style=for-the-badge)](https://arxiv.org/pdf/2612.49133)
[![Unitree G1 Deployment](https://img.shields.io/badge/Unitree%20G1-Real--World%20Code%20Coming%20Soon-E48A0A?style=for-the-badge)](https://Liwei-Zhu.github.io/A2G/#real-world)

**Full Open-Source Release Coming Soon — Including the Complete Unitree G1 Humanoid Real-World Deployment Stack!**

</div>

---

> [!IMPORTANT]
> **Full Open-Source Release Notice:** Unlike most VLN works that only release simulation code, **we will soon open-source the complete end-to-end real-world deployment codebase for the Unitree G1 humanoid robot** (monocular RGB & odometry streaming, zero-call local policy-graph server, and closed-loop humanoid locomotion interface), together with **all A2G training/compilation source code, compiled policy graphs, model weights/checkpoints, and complete experiment logs** (offline multi-agent evolution traces and full R2R-CE / RxR-CE evaluation logs). **Star this repository to get notified upon release!**

---

## Overview

<p align="center">
  <img src="assets/img/fig1.png" alt="Overview of A2G" width="100%">
</p>

**Does adaptive navigation require a planning agent at test time?** Existing agentic Vision-and-Language Navigation (VLN) methods rely on online reasoning to orchestrate skills, verify task progress, and recover from deviations—incurring substantial computation, token overhead, and latency in the control loop even when agent calls are thinned or overlapped asynchronously.

Building on the observation that **while navigation tasks vary, much of their decision logic is shared across instructions and environments**, we introduce **A2G (Agents to Graphs)**, a framework that shifts agentic reasoning from *online decision-making* to *offline policy construction*. Through offline multi-agent collaboration that traces failures along graph dependencies, A2G compiles navigation experience into a frozen, reusable policy graph $G^{\star}$ while keeping all underlying skill weights frozen. At deployment, the graph remains fixed, yet its realized execution path adapts dynamically to real-time observations with **zero online planning-agent calls**.

### Key Highlights

- **From Online Agents to Frozen Policy Graphs:** Compiles shared navigation decision logic once offline into a deterministic, executable policy graph $G^{\star}$ that runs locally with **zero online agent calls** and **9.6 ms** control-plane latency (**>600×** faster than online planning agents).
- **Failure-Aware Context Routing & Bidirectional Contract Negotiation:** Addresses failure attribution ambiguity and cross-module interdependencies by coordinating *Coordinator*, *Subgraph*, and *Checkpoint* agents to jointly refine evidence interfaces, exit gates, and recovery branches without updating any VLN weights.
- **State-of-the-Art Accuracy, Zero-Shot Transfer & Real-World Deployment:** Using only **5%** of the R2R-CE training split, A2G reaches **82.1% SR / 73.9% SPL** on monocular R2R-CE Val-Unseen, transfers zero-shot to **RxR-CE Val-Unseen (84.2% SR)** and across backbones (**4B → 9B**), reduces token cost by **60×–223×** (**0** online tokens; **2.6k** amortized offline), and enables responsive closed-loop navigation on a **Unitree G1** humanoid robot.

## Open-Source Roadmap

- [x] Project webpage & real-world Unitree G1 / Habitat demo videos ([Project Page](https://Liwei-Zhu.github.io/A2G/))
- [ ] **Full source code** (offline multi-agent compilation, Failure-Aware Context Routing, Bidirectional Contract Negotiation, and local executor)
- [ ] **Unitree G1 real-world deployment code** (monocular RGB & odometry streaming, closed-loop policy-graph server, and robot locomotion interface)
- [ ] **Compiled policy graphs & model weights/checkpoints**
- [ ] **Complete experiment logs & evaluation traces** (R2R-CE, RxR-CE, ablations, and evolution logs)

## Citation

```bibtex
@misc{zhu2026needagentstesttime,
      title={Do We Need Agents at Test Time? Rethinking Agentic Vision-and-Language Navigation},
      author={Liwei Zhu and Sen Wang and Leyan Zhou and Yunfei Bao and Miao Kang and Jie Wang and Sanping Zhou},
      year={2026},
      eprint={2612.49133},
      archivePrefix={arXiv},
      primaryClass={cs.RO},
      url={https://arxiv.org/abs/2612.49133},
}
```
